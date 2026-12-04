"use strict";

// App-seitiges Mapping: welche Schonzeiten-/Tipp-Fischart(en) gehören zu
// welchem Fischwissen-Eintrag. Bewusst hier und nicht in den Datenbanken
// selbst, weil Fischwissen- und Schonzeiten-Datenbank teils andere Fischart-Namen
// verwenden (z. B. "Koppe" vs. "Groppe", "Brassen" vs. "Brachsen").
// Fischbilder: gemeinfreie Kupfertafeln von Marcus Elieser Bloch (1782-1795) und
// gemeinfreie Zeichnungen von Duane Raver (U.S. Fish and Wildlife Service);
// Schwarzmundgrundel: Zeichnung, Herkunft nicht ermittelt (siehe README).
// Einzelnachweise mit Links stehen im README unter "Bilder".
const FISCH_BILDER = {
  Karpfen: "Karpfen", Karausche: "Karausche", Barbe: "Barbe", Brassen: "Brassen", Rotauge: "Rotauge",
  Rotfeder: "Rotfeder", Schleie: "Schleie", Elritze: "Elritze", Hecht: "Hecht", Quappe: "Quappe",
  "Europäischer Wels": "Wels", Bachforelle: "Bachforelle", Bachsaibling: "Bachsaibling", Äsche: "Aesche",
  Huchen: "Huchen", Regenbogenforelle: "Regenbogenforelle", Nase: "Nase", Rapfen: "Rapfen",
  "Schwarzer Zwergwels": "Schwarzer_Zwergwels", Koppe: "Koppe", Flussbarsch: "Flussbarsch", Zander: "Zander",
  Aal: "Aal", Döbel: "Doebel", Stör: "Stoer", Schwarzmundgrundel: "Schwarzmundgrundel"
};

// Sichtbarer Bildnachweis je Art (Tafelnummer bei Bloch bzw. Zeichner).
const BLOCH_TAFEL = {
  Aal: "LXXIII", Äsche: "XXIV", Bachforelle: "XXII", Barbe: "XVIII", Brassen: "XIII", Döbel: "V",
  Elritze: "VIII", Flussbarsch: "LII", Hecht: "XXXII", Huchen: "C", Karausche: "XI", Karpfen: "XVI",
  Koppe: "XXXIX", Nase: "III", Quappe: "LXX", Rapfen: "VII", Rotauge: "II", Rotfeder: "I",
  Schleie: "XIV", Stör: "LXXXVIII", "Europäischer Wels": "XXXIV", Zander: "LI"
};
const RAVER = ["Bachsaibling", "Regenbogenforelle", "Schwarzer Zwergwels"];
function bildnachweisFuer(art) {
  if (BLOCH_TAFEL[art]) return `Tafel ${BLOCH_TAFEL[art]}: Marcus Elieser Bloch, Naturgeschichte der Fische (1782–1795), gemeinfrei`;
  if (RAVER.includes(art)) return "Zeichnung: Duane Raver, U.S. Fish and Wildlife Service, gemeinfrei";
  return "";
}

const FISCHWISSEN_MAPPING = {
  Karpfen: { tippsFischArt: "Karpfen", schonzeitenFischart: ["Karpfen"] },
  Karausche: { tippsFischArt: "Karausche", schonzeitenFischart: ["Karausche"] },
  Barbe: { tippsFischArt: "Barbe", schonzeitenFischart: ["Barbe"] },
  Brassen: { tippsFischArt: "Brassen", schonzeitenFischart: ["Brachsen"] },
  Rotauge: { tippsFischArt: "Rotauge", schonzeitenFischart: ["Rotauge"] },
  Rotfeder: { tippsFischArt: "Rotfeder", schonzeitenFischart: ["Rotfeder"] },
  Schleie: { tippsFischArt: "Schleie", schonzeitenFischart: ["Schleie"] },
  Elritze: { tippsFischArt: "Elritze", schonzeitenFischart: ["Elritze"] },
  Hecht: { tippsFischArt: "Hecht", schonzeitenFischart: ["Hecht"] },
  Quappe: { tippsFischArt: "Quappe", schonzeitenFischart: ["Quappe"] },
  "Europäischer Wels": { tippsFischArt: "Wels", schonzeitenFischart: ["Wels"] },
  Bachforelle: { tippsFischArt: "Forelle", schonzeitenFischart: ["Bachforelle"] },
  // Bachsaibling/Äsche: eigene Tipps plus zwei allgemeine Forellen-Tipps,
  // die auch auf sie zutreffen (Anströmverhalten Nr. 71,
  // Drift-Fressen Nr. 76) - keine pauschale Forelle-Uebernahme.
  Bachsaibling: { tippsFischArt: "Bachsaibling", zusatzTippsNr: [71, 76], schonzeitenFischart: ["Bachsaibling"] },
  Äsche: { tippsFischArt: "Äsche", zusatzTippsNr: [71, 76], schonzeitenFischart: ["Äsche"] },
  Huchen: { tippsFischArt: "Huchen", schonzeitenFischart: ["Huchen"] },
  Regenbogenforelle: { tippsFischArt: "Forelle", schonzeitenFischart: ["Regenbogenforelle"] },
  Nase: { tippsFischArt: "Nase", schonzeitenFischart: ["Nase"] },
  Rapfen: { tippsFischArt: "Rapfen", schonzeitenFischart: ["Rapfen"] },
  "Schwarzer Zwergwels": { tippsFischArt: "Schwarzer Zwergwels", schonzeitenFischart: ["Schwarzer Zwergwels"] },
  Koppe: { tippsFischArt: "Koppe", schonzeitenFischart: ["Groppe"] },
  Flussbarsch: { tippsFischArt: "Barsch", schonzeitenFischart: ["Flussbarsch"] },
  Zander: { tippsFischArt: "Zander", schonzeitenFischart: ["Zander"] },
  Aal: { tippsFischArt: "Aal", schonzeitenFischart: ["Aal"] },
  Döbel: { tippsFischArt: "Döbel", schonzeitenFischart: ["Döbel"] },
  Stör: { tippsFischArt: "Stör", schonzeitenFischart: ["Stör"] },
  Schwarzmundgrundel: { tippsFischArt: "Schwarzmundgrundel", schonzeitenFischart: ["Schwarzmundgrundel"] }
};

function parseFischwissenCsv(text) {
  const rows = parseSemicolonCsv(text);
  if (rows.length === 0) return [];

  const headers = rows.shift();
  if (headers.length !== 16) throw new Error(`Unerwartete Spaltenzahl: ${headers.length}`);

  return rows.map((values, index) => {
    if (values.length !== headers.length) {
      throw new Error(`Unerwartete Spaltenzahl in Datenzeile ${index + 2}: ${values.length}`);
    }
    const [, fischart, bilddatei, zusammenfassung, fangWissenTeaser, fangWissenText, interessantTeaser, interessantText, familie, , , erkennungsmerkmale, verwechslung, verzehrTeaser, verzehrText] = values;
    return {
      id: fischart,
      bild: null, // Bild kommt aus FISCH_BILDER (assets/Fische)
      zusammenfassung,
      fangWissen: { teaser: fangWissenTeaser, text: fangWissenText },
      interessantesWissen: { teaser: interessantTeaser, text: interessantText },
      verzehr: { teaser: verzehrTeaser, text: verzehrText },
      familie,
      erkennungsmerkmale,
      verwechslung
    };
  });
}

const FISCHWISSEN = parseFischwissenCsv(FISCHWISSEN_CSV).map((eintrag) => {
  const mapping = FISCHWISSEN_MAPPING[eintrag.id] || {};
  return {
    ...eintrag,
    bild: FISCH_BILDER[eintrag.id] ? `assets/Fische/${FISCH_BILDER[eintrag.id]}.jpg` : null,
    tippsFischArt: mapping.tippsFischArt || null,
    zusatzTippsNr: mapping.zusatzTippsNr || [],
    schonzeitenFischart: mapping.schonzeitenFischart || [],
    bildnachweis: FISCH_BILDER[eintrag.id] ? bildnachweisFuer(eintrag.id) : ""
  };
});
