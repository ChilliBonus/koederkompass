"use strict";

const BUNDESLAND_REIHENFOLGE = ["Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen", "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen"];

// Datum der Recherche je Land (RLP, NRW, Saarland: 2026-08-16;
// die uebrigen 13 Laender: 2026-12-04), jeweils aus den amtlichen Landesverordnungen.
const RECHERCHE_DATUM = Object.fromEntries(BUNDESLAND_REIHENFOLGE.map((land) => [
  land,
  ["Rheinland-Pfalz", "Nordrhein-Westfalen", "Saarland"].includes(land) ? "16. August 2026" : "4. Dezember 2026"
]));
const SCHONZEIT_GRUPPEN = ["Fische", "Neunaugen", "Krebse", "Muscheln"];

function parseSchonzeitenCsv(text) {
  const rows = parseSemicolonCsv(text);
  if (rows.length === 0) return [];

  const headers = rows.shift();
  if (headers.length !== 10) throw new Error(`Unerwartete Spaltenzahl: ${headers.length}`);

  const splitList = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
  return rows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(`Unerwartete Spaltenzahl in Datenzeile ${index + 2}: ${values.length}`);
    }
    return {
      fischart: values[1],
      fischGruppe: splitList(values[2]),
      fischfamilie: values[3],
      bundesland: values[4],
      schonzeit: values[5],
      mindestmass: values[6],
      laichzeit: values[7]
    };
  });
}

const SCHONZEITEN_ENTRIES = parseSchonzeitenCsv(SCHONZEITEN_CSV);

// Gruppiert nach Fischart-Variante (z.B. Bachforelle/Regenbogenforelle bei
// mehreren Varianten pro Fischwissen-Eintrag), darunter je Bundesland eine
// Zeile - vermeidet Wiederholungen wie "Saarland, Saarland, Saarland" bei
// Arten mit mehreren Varianten.
function schonzeitenGruppiertFuerFischarten(fischartListe) {
  return fischartListe.map((fischart) => {
    const eintraege = BUNDESLAND_REIHENFOLGE.map((bundesland) => {
      return SCHONZEITEN_ENTRIES.find((entry) => entry.fischart === fischart && entry.bundesland === bundesland) || null;
    });
    return { fischart, eintraege };
  });
}

// Schonzeit taggenau: Jahresbalken auf Basis eines Jahres mit 365 Tagen
// (29.02. zaehlt wie 28.02.). Ein Wert darf einen Zusatz tragen
// ("15.03.-30.04. (außer Rhein, Mosel, Lahn)"); fuer Balken und Status zaehlt
// nur der Datumsbereich am Anfang, der ganze Text steht in der Karte.
const SZ_JAHR = 365;
const SZ_MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function szTagImJahr(tag, monat) {
  const t = monat === 2 && tag > 28 ? 28 : tag;
  return Math.round((Date.UTC(2025, monat - 1, t) - Date.UTC(2025, 0, 1)) / 864e5);
}

function szHeute(datum = new Date()) {
  return szTagImJahr(datum.getDate(), datum.getMonth() + 1);
}

function schonzeitBereich(schonzeit) {
  const wert = String(schonzeit || "").trim();
  if (!wert) return { typ: "keine" };
  if (wert.toLocaleLowerCase("de-DE").startsWith("ganzjährig geschont")) return { typ: "ganz" };
  const r = wert.match(/^(\d{1,2})\.(\d{1,2})\.\s*[-–]\s*(\d{1,2})\.(\d{1,2})\./);
  if (!r) return { typ: "unbekannt" };
  const [st, sm, et, em] = r.slice(1, 5).map(Number);
  if (st < 1 || st > 31 || et < 1 || et > 31 || sm < 1 || sm > 12 || em < 1 || em > 12) return { typ: "unbekannt" };
  return { typ: "bereich", st, sm, et, em, von: szTagImJahr(st, sm), bis: szTagImJahr(et, em) };
}

function schonzeitAktiv(schonzeit, datum = new Date()) {
  const b = schonzeitBereich(schonzeit);
  if (b.typ === "ganz") return true;
  if (b.typ !== "bereich") return false;
  const heute = szHeute(datum);
  return b.von <= b.bis ? heute >= b.von && heute <= b.bis : heute >= b.von || heute <= b.bis;
}

function szDatum(tag, monat) {
  return `${String(tag).padStart(2, "0")}.${String(monat).padStart(2, "0")}.`;
}

// Status in Worten: [css-Klasse, Text]. Leer heisst bewusst nicht "frei".
function schonzeitStatus(schonzeit, datum = new Date()) {
  const b = schonzeitBereich(schonzeit);
  if (b.typ === "ganz") return ["geschont", "ganzjährig geschont"];
  if (b.typ === "keine") return ["ohne", "keine Schonzeit eingetragen"];
  if (b.typ === "unbekannt") return ["ohne", "siehe Text"];
  return schonzeitAktiv(schonzeit, datum)
    ? ["geschont", `geschont bis ${szDatum(b.et, b.em)}`]
    : ["frei", `Schonzeit ab ${szDatum(b.st, b.sm)}`];
}

// [von, bis) in Tagen; ueber den Jahreswechsel zwei Abschnitte
function szAbschnitte(von, bis) {
  return von <= bis ? [[von, bis + 1]] : [[von, SZ_JAHR], [0, bis + 1]];
}

function laichAbschnitte(laichzeit) {
  const monate = laichzeitMonate(laichzeit);
  const abschnitte = [];
  let start = null;
  for (let i = 0; i <= 12; i += 1) {
    const an = i < 12 && monate[i];
    if (an && start === null) start = i;
    if (!an && start !== null) {
      abschnitte.push([szTagImJahr(1, start + 1), i === 12 ? SZ_JAHR : szTagImJahr(1, i + 1)]);
      start = null;
    }
  }
  return abschnitte;
}

function szEsc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function szProzent(tage) {
  return `${(tage / SZ_JAHR * 100).toFixed(2)}%`;
}

function schonzeitBalkenHtml(schonzeit, laichzeit, datum = new Date()) {
  const b = schonzeitBereich(schonzeit);
  let segmente = "";
  if (b.typ === "ganz") segmente = `<span class="sz-seg sz-schon" style="left:0;width:100%"></span>`;
  if (b.typ === "bereich") {
    segmente = szAbschnitte(b.von, b.bis).map(([von, bis]) =>
      `<span class="sz-seg sz-schon sz-kante" style="left:${szProzent(von)};width:${szProzent(bis - von)}"></span>`).join("");
  }
  const laich = laichAbschnitte(laichzeit).map(([von, bis]) =>
    `<span class="sz-seg sz-laich" style="left:${szProzent(von)};width:${szProzent(bis - von)}"></span>`).join("");
  const raster = SZ_MONATE.slice(1).map((_, i) => `<i style="left:${szProzent(szTagImJahr(1, i + 2))}"></i>`).join("");
  return `<div class="sz-year" aria-hidden="true">
    <div class="sz-bar"><span class="sz-raster">${raster}</span>${segmente}</div>
    <div class="sz-bar sz-bar-laich">${laich}</div>
    <span class="sz-heute" style="left:${szProzent(szHeute(datum))}"></span>
    <div class="sz-monate">${SZ_MONATE.map((m) => `<span>${m[0]}</span>`).join("")}</div>
  </div>`;
}

// Eine Karte je Art und Land; mitName=false auf der Fischkarte.
function schonzeitKarteHtml(entry, { name = "", datum = new Date() } = {}) {
  const [klasse, text] = schonzeitStatus(entry.schonzeit, datum);
  const schonzeit = entry.schonzeit ? szEsc(entry.schonzeit.replace(/^(\d{1,2}\.\d{1,2}\.)\s*-\s*/, "$1 – ")) : `<span class="sz-leer">keine eingetragen</span>`;
  return `<div class="sz-card">
    <div class="sz-head"><span class="sz-name">${szEsc(name)}</span><span class="sz-status sz-${klasse}">${szEsc(text)}</span></div>
    <p class="sz-facts">Schonzeit <b>${schonzeit}</b> · Mindestmaß <b>${szEsc(entry.mindestmass || "–")}</b><br>Laichzeit <b>${szEsc(entry.laichzeit || "–")}</b></p>
    ${schonzeitBalkenHtml(entry.schonzeit, entry.laichzeit, datum)}
  </div>`;
}

const SZ_LEGENDE_HTML = `<div class="sz-legende"><span class="sz-l-schon">Schonzeit</span><span class="sz-l-laich">Laichzeit</span><span class="sz-l-heute">heute</span></div>`;

function laichzeitMonate(laichzeit) {
  const monate = Array(12).fill(false);
  const wert = String(laichzeit || "").trim();
  if (!wert) return monate;

  const ohneZusatz = wert.replace(/\s*\(.*\)\s*$/, "").trim();
  const bereich = ohneZusatz.match(/^(?:Ende\s+)?([A-Za-zÄÖÜäöüß]+)-([A-Za-zÄÖÜäöüß]+)$/);
  if (!bereich) return monate;

  const monatsnummern = {
    januar: 1, februar: 2, märz: 3, april: 4, mai: 5, juni: 6,
    juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12
  };
  const startMonat = monatsnummern[bereich[1].toLocaleLowerCase("de-DE")];
  const endMonat = monatsnummern[bereich[2].toLocaleLowerCase("de-DE")];
  if (!startMonat || !endMonat) return monate;

  let monat = startMonat;
  while (true) {
    monate[monat - 1] = true;
    if (monat === endMonat) break;
    monat = monat === 12 ? 1 : monat + 1;
  }
  return monate;
}

function schonzeitenFuerBundesland(bundesland) {
  const gruppeFuer = (entry) => {
    if (entry.fischfamilie === "Neunauge (Rundmaul)") return "Neunaugen";
    if (entry.fischfamilie === "Krebs") return "Krebse";
    if (entry.fischfamilie === "Muschel") return "Muscheln";
    return "Fische";
  };

  const entries = SCHONZEITEN_ENTRIES.filter((entry) => entry.bundesland === bundesland);
  return SCHONZEIT_GRUPPEN.map((gruppe) => ({
    gruppe,
    eintraege: entries.filter((entry) => gruppeFuer(entry) === gruppe)
      .sort((a, b) => a.fischart.localeCompare(b.fischart, "de"))
  })).filter((gruppe) => gruppe.eintraege.length > 0);
}
