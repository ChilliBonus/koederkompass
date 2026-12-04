"use strict";

const SPECIES = [
  { id: "Barsch", groups: ["Raubfisch"] },
  { id: "Hecht", groups: ["Raubfisch"] },
  { id: "Zander", groups: ["Raubfisch"] },
  { id: "Forelle", groups: ["Raubfisch"] },
  { id: "Aal", groups: ["Raubfisch"] },
  { id: "Wels", groups: ["Raubfisch"] },
  { id: "Döbel", groups: ["Friedfisch", "Raubfisch"] },
  { id: "Karpfen", groups: ["Friedfisch"] }
];

const FISCHGRUPPEN = ["Raubfisch", "Friedfisch"];
const GEWAESSERTYPEN = ["Fluss", "See"];

function parseSemicolonCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ";") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.some((value) => value !== "")) rows.push(row);
  }
  if (quoted) throw new Error("Ungeschlossenes Anfuehrungszeichen in der CSV");
  return rows;
}

function parseAngelwissenCsv(text) {
  const rows = parseSemicolonCsv(text);
  if (rows.length === 0) return [];

  const headers = rows.shift();
  if (headers.length !== 13 && headers.length !== 14) {
    throw new Error(`Unerwartete Spaltenzahl: ${headers.length}`);
  }

  const splitList = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
  return rows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(`Unerwartete Spaltenzahl in Datenzeile ${index + 2}: ${values.length}`);
    }
    return {
      nr: Number.parseInt(values[0], 10),
      info: values[1],
      fischArt: values[2],
      fischGruppe: splitList(values[3]),
      fischfamilie: values[4],
      gewaessertyp: values[5],
      kategorie: splitList(values[6]),
      quelle: values[7],
      datum: values[8],
      pruefScore: values[9],
      quellenRecherche: values[10],
      geprueftAm: values[11],
      kontrolle: values[12] || "",
      leitsatz: values[13] || ""
    };
  });
}

function distinctValuesByFrequency(entries, getValue) {
  const counts = new Map();
  entries.forEach((entry) => {
    const value = getValue(entry);
    if (!value) return;
    counts.set(value, (counts.get(value) || 0) + 1);
  });
  return Array.from(counts.keys()).sort((a, b) => {
    return counts.get(b) - counts.get(a) || a.localeCompare(b, "de");
  });
}

function categoriesForEntries(entries) {
  const counts = new Map();
  entries.forEach((entry) => {
    entry.kategorie.forEach((category) => {
      counts.set(category, (counts.get(category) || 0) + 1);
    });
  });
  return Array.from(counts.keys()).sort((a, b) => {
    return counts.get(b) - counts.get(a) || a.localeCompare(b, "de");
  });
}

function familiesForEntries(entries) {
  return distinctValuesByFrequency(entries, (entry) => entry.fischfamilie);
}

// Filter-Typen "fischart", "fischgruppe", "fischfamilie" und "allgemein" beschreiben
// alle dieselbe Frage ("welcher Fisch?") und werden deshalb zu einer gemeinsamen
// Dimension zusammengefasst - innerhalb einer Dimension gilt ODER (mehr Auswahl =
// mehr Treffer), zwischen den drei Dimensionen (Fisch / Gewaessertyp / Kategorie)
// gilt UND (mehr aktive Dimensionen = weniger oder gleich viele Treffer).
const FILTER_DIMENSIONS = {
  fisch: new Set(["fischart", "fischgruppe", "fischfamilie", "allgemein"]),
  gewaessertyp: new Set(["gewaessertyp"]),
  kategorie: new Set(["kategorie"])
};

// Ein Eintrag ohne Fischart UND ohne Fischgruppe gilt laut Datenbank-Konvention
// fuer alle Fische. Solche Eintraege werden bei jeder Fisch-Auswahl zusaetzlich
// mit angezeigt - sonst fehlen bei "Hecht" genau die allgemeinen Standort-,
// Wetter- und Koedertipps, die auch fuer den Hecht gelten.
function istAllgemeingueltig(entry) {
  return entry.fischArt === "" && entry.fischGruppe.length === 0;
}

function matchesFilter(entry, filter) {
  if (filter.type === "fischart") return entry.fischArt === filter.value || istAllgemeingueltig(entry);
  if (filter.type === "fischgruppe") return entry.fischGruppe.includes(filter.value) || istAllgemeingueltig(entry);
  if (filter.type === "fischfamilie") return entry.fischfamilie === filter.value || istAllgemeingueltig(entry);
  if (filter.type === "allgemein") return istAllgemeingueltig(entry);
  if (filter.type === "gewaessertyp") return entry.gewaessertyp === filter.value || entry.gewaessertyp === "";
  if (filter.type === "kategorie") return entry.kategorie.includes(filter.value);
  return false;
}

function poolForFilters(entries, selectedFilters) {
  const dimensions = Object.values(FILTER_DIMENSIONS).map((types) => {
    return selectedFilters.filter((filter) => types.has(filter.type));
  }).filter((filtersInDimension) => filtersInDimension.length > 0);

  if (dimensions.length === 0) return entries.slice().sort((a, b) => a.nr - b.nr);

  return entries.filter((entry) => {
    return dimensions.every((filtersInDimension) => {
      return filtersInDimension.some((filter) => matchesFilter(entry, filter));
    });
  }).sort((a, b) => a.nr - b.nr);
}

const ANGELWISSEN_ENTRIES = parseAngelwissenCsv(ANGELWISSEN_CSV);
const KATEGORIEN = categoriesForEntries(ANGELWISSEN_ENTRIES);
const FISCHFAMILIEN = familiesForEntries(ANGELWISSEN_ENTRIES);
