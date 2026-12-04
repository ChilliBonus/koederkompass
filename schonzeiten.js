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

function schonzeitMonate(schonzeit) {
  const monate = Array(12).fill(false);
  const wert = String(schonzeit || "").trim();
  if (!wert) return monate;
  // Ein Wert darf einen Zusatz in Klammern tragen ("15.03.-30.04. (außer Rhein,
  // Mosel, Lahn)"). Fuer das Monatsraster zaehlt nur der Datumsbereich davor,
  // der Zusatz steht als Text in der Tabellenzelle.
  const ohneZusatz = wert.replace(/\s*\(.*\)\s*$/, "").trim();
  if (ohneZusatz.toLocaleLowerCase("de-DE") === "ganzjährig geschont") return monate.fill(true);

  const bereich = ohneZusatz.match(/^(\d{1,2})\.(\d{1,2})\.-(\d{1,2})\.(\d{1,2})\.$/);
  if (!bereich) return monate;

  const startTag = Number(bereich[1]);
  const startMonat = Number(bereich[2]);
  const endTag = Number(bereich[3]);
  const endMonat = Number(bereich[4]);
  if (startTag < 1 || startTag > 31 || endTag < 1 || endTag > 31) return monate;
  if (startMonat < 1 || startMonat > 12 || endMonat < 1 || endMonat > 12) return monate;

  let monat = startMonat;
  while (true) {
    monate[monat - 1] = true;
    if (monat === endMonat) break;
    monat = monat === 12 ? 1 : monat + 1;
  }
  return monate;
}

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
