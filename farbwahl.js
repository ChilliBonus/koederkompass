// Farbwahl am Wasser: Licht -> Wasser -> Zielfisch -> Farbvorschlag mit eigenen Koedern.
(function () {
  "use strict";

  // Koeder werden als Gummifisch in ihren Farben gezeichnet (koederbild.js), keine Fotos.
  const BILD = (id, label) => `<div class="fw-bild">${window.koederBild ? window.koederBild(id, label) : ""}</div>`;

  // Farbbeschreibung je Koeder (interne Kennung bleibt fuer das Bild).
  const LURES = {
    B1: { farbe: "Weiß, glatt" },
    B3: { farbe: "Chartreuse mit türkisem Rücken, gelber Schwanz" },
    B4: { farbe: "Dunkel-Oliv mit Glitter" },
    B6: { farbe: "Gelb-transparent (Bernstein) mit Glitter" },
    B10: { farbe: "Chartreuse" },
    C11: { farbe: "Weiß mit rotem Kopf" },
    C12: { farbe: "Firetiger: Grün-Orange mit dunklen Streifen" },
    C13: { farbe: "Chartreuse mit Glitter" },
    C14: { farbe: "Gelb-Orange mit dunklen Streifen" },
    C15: { farbe: "Dunkel-Oliv" },
    C16: { farbe: "Silber-Weiß mit dunklem Rücken" },
    C17: { farbe: "Weiß-Gelb, oranger Schwanz" },
    C19: { farbe: "Klar-Silber mit Glitter" },
    C20: { farbe: "Dunkler Rücken, heller Bauch, oranger Schwanz" },
    C21: { farbe: "Rosa" },
    C22: { farbe: "Weiß" },
    KL: { farbe: "Chartreuse mit dunklem Rücken, UV-aktiv" },
    IV: { farbe: "Grün-Orange, UV-aktiv" },
    KR: { farbe: "Gedecktes Braun-Rosa" },
    R1: { farbe: "Silber mit grauem Rücken und roten Akzenten" },
    R2: { farbe: "Silber mit blauem Rücken" }
  };

  const QUESTIONS = [
    { key: "licht", title: "Wie ist das Licht?", options: [
      ["sonne", "☀️ Sonne", "Klarer Himmel, Schatten scharf"],
      ["wolken", "☁️ Wolken", "Bedeckt, diffuses Licht"],
      ["daemmerung", "🌆 Dämmerung", "Rund um Sonnenauf- und -untergang"],
      ["nacht", "🌙 Nacht", "Dunkel, Mond oder Laternen"]
    ] },
    { key: "wasser", title: "Wie ist das Wasser?", options: [
      ["klar", "Klar", "Grund in 1 m Tiefe gut zu sehen"],
      ["gruen", "Grünlich", "Algen, nährstoffreich, Köder nach ca. 30 cm weg", "Planktontrübung · eutroph"],
      ["lehmig", "Lehmig", "Milchig-braun nach Regen oder Hochwasser", "Schwebstofftrübung · mineralisch"],
      ["braun", "Braun (Moor)", "Tee- bis colafarben, oft klar, aber dunkel", "Braunwasser · huminstoffreich · dystroph"]
    ] },
    { key: "fisch", title: "Zielfisch?", options: [
      ["barsch", "Barsch", "Sichtjäger, sieht Grün bis Orange"],
      ["zander", "Zander", "Sieht im Zwielicht sehr gut"],
      ["hecht", "Hecht", "Wenig zu Farben erforscht"]
    ] }
  ];

  function caseFor(l, w) {
    if (l === "nacht") return {
      rule: "Nachts sieht der Fisch kaum Farben, nur hell und dunkel. Ein klarer Umriss zählt mehr als der Farbton.",
      lures: [["B4", "Dunkel: hebt sich als Schatten gegen den helleren Himmel ab."], ["C15", "Dunkel ohne Glitter: reiner Umriss."], ["C14", "Hell mit Streifen: viel Hell-Dunkel-Kontrast, falls dunkel nicht beißt."], ["IV", "Leuchtet nach UV-Licht nach. Hilft nur, wenn noch etwas Restlicht da ist (ungeprüft)."]]
    };
    if (l === "daemmerung") return {
      rule: w === "klar" ? "Orange, Glitter, Kontrast. Im Zwielicht sieht der Zander sehr gut und reagiert auf Kontrast." : "Orange und Chartreuse, dazu Kontrast. Trübes Wasser braucht mehr Helligkeit.",
      lures: w === "klar"
        ? [["C14", "Orange liegt in dem Bereich, den Barsch und Zander am besten sehen."], ["IV", "Grün und Orange treffen genau ihre beiden Sehzellen."], ["KL", "Dunkler Rücken, heller Bauch: von unten ein starker Hell-Dunkel-Kontrast."], ["C20", "Dunkler Rücken plus oranger Schwanz: Umriss und Farbsignal zugleich."]]
        : [["IV", "Grün und Orange treffen beide Sehzellen und heben sich im trüben Wasser ab."], ["KL", "Heller Bauch bleibt sichtbar, der dunkle Rücken gibt den Umriss."], ["C14", "Gelb-Orange trägt im trüben Wasser weit."], ["C13", "Chartreuse ist eine der hellsten Farben im trüben Wasser, der Glitter blitzt."]]
    };
    if (w === "braun") return {
      rule: "Neongelb oder Chartreuse, egal welches Wetter. In teefarbenem Wasser verschwindet Blau zuerst, Gelb trägt am weitesten.",
      lures: [["B3", "Chartreuse und Gelb tragen in teefarbenem Wasser am weitesten."], ["C13", "Chartreuse mit Glitter: hell und blitzend."], ["KL", "Heller Chartreuse-Bauch, dunkler Rücken liefert den Umriss."], ["B10", "Reines Chartreuse: die Signalfarbe ohne Ablenkung."]]
    };
    if (w === "gruen") return {
      rule: "Dunkel mit Kontrast. Im grünen Algenwasser verschwimmen grüne Köder mit dem Hintergrund, ein dunkler Umriss oder dunkle Streifen fallen mehr auf.",
      lures: [["C15", "Dunkel-Oliv: klarer dunkler Umriss gegen das grüne Licht."], ["B4", "Dunkel mit etwas Glitter: Umriss plus kurzes Aufblitzen."], ["C20", "Dunkler Rücken für den Umriss, oranger Schwanz hebt sich vom Grün ab."], ["C12", "Firetiger: dunkle Streifen und Orange, das sich vom grünen Wasser abhebt."]]
    };
    if (l === "sonne" && w === "klar") return {
      rule: "Natürlich und hell. Weiß, Silber, Glitter: wie ein kleiner Weißfisch in der Sonne.",
      lures: [["B1", "Weiß wirkt wie ein heller Beutefisch. Bei guter Sicht reicht natürlich."], ["C19", "Silber-Glitter blitzt in der Sonne wie Fischschuppen."], ["C16", "Dunkler Rücken, heller Bauch: gefärbt wie ein echter Weißfisch."], ["R1", "Gefärbt wie ein Rotauge, typische Beute bei klarer Sicht."]]
    };
    if (l === "wolken" && w === "klar") return {
      rule: "Natürlich, aber gedeckter. Bernstein, Braun, Oliv: die Farben von Grundel, Kaulbarsch und Gründling.",
      lures: [["B6", "Bernstein-Ton: gedeckt und natürlich, wie eine Grundel."], ["KR", "Gedecktes Braun: natürlich bei wenig Licht."], ["B4", "Dunkel-Oliv mit Glitter: gedeckt, blitzt aber ein wenig."], ["C15", "Dunkel-Oliv: natürliche Farbe am Grund."]]
    };
    if (l === "sonne" && w === "lehmig") return {
      rule: "Heller Körper, dunkler Rückenstreifen, oranger Schwanz. Kontrast, der im lehmigen Wasser sichtbar bleibt.",
      lures: [["C17", "Heller Körper bleibt sichtbar, der orange Schwanz setzt ein Signal in einer Farbe, die der Barsch gut sieht."], ["C20", "Dunkler Rücken und heller Bauch geben Kontrast, Orange als Signal."], ["C11", "Weiß mit Rot: starker Kontrast am Kopf."], ["C22", "Ganz weiß: die hellste Farbe im trüben Wasser."]]
    };
    return {
      rule: "Grell und kontrastreich: Pink, Firetiger, Orange. Die auffälligsten Farben für schlechte Sicht.",
      lures: [["C21", "Rosa wirkt für den Barsch wie ein Rot-Ton plus Helligkeit: auffällig."], ["C12", "Firetiger: Grün und Orange plus dunkle Streifen, viel Kontrast."], ["C14", "Gelb-Orange: leuchtend und gut sichtbar."], ["IV", "Grün-Orange trifft beide Sehzellen des Barsches."]]
    };
  }

  const FISH = { barsch: "Barsch", zander: "Zander", hecht: "Hecht" };
  const UV = ["KL", "IV"];

  // Alle Hinweise an einer Stelle. "wenn" entscheidet, ob ein Hinweis zur aktuellen
  // Auswahl passt; ohne "wenn" gilt er immer. "tipp" = Nummer in der Angelwissen-Datenbank.
  const RULES = [
    { t: "ok", x: "Barsch, Zander und Hecht haben nur Sehzellen für Grün (ca. 533 nm) und Orange-Rot (ca. 605 nm), keine für Blau oder UV. Blau sehen sie nur als hell oder dunkel.", tipp: 33 },
    { t: "ok", x: "Der Barsch sieht Grün, Gelb, Orange und Rot am besten. Blaue Köder und reine UV-Effekte bringen bei ihm nichts.", tipp: 33, wenn: (s) => s.fisch === "barsch" },
    { t: "ok", x: "Der Barsch ist ein Sichtjäger: tagsüber aktiv, Spitzen morgens und abends, nachts kaum.", tipp: 35, wenn: (s) => s.fisch === "barsch" },
    { t: "warn", x: "Beim Barsch zählt der Kontrast zum Wasser mehr als die Lieblingsfarbe: klares Wasser weiß oder silbrig, braunes Wasser gelb oder orange, grün-algiges Wasser eher dunkel bis schwarz.", tipp: 34, wenn: (s) => s.fisch === "barsch" },
    { t: "ok", x: "Der Zander sieht bei wenig Licht sehr gut (Restlichtverstärker im Auge) und jagt in der Dämmerung am erfolgreichsten. Dann zählt Kontrast mehr als der genaue Farbton.", tipp: 59, wenn: (s) => s.fisch === "zander" || s.licht === "daemmerung" },
    { t: "warn", x: "Zander: im trüben Wasser und in der Dämmerung grelle Töne (Chartreuse, Firetiger, Orange) oder harte Hell-Dunkel-Kontraste, im klaren Wasser bei Tageslicht gedeckte Naturtöne mit etwas Glitter.", tipp: 64, wenn: (s) => s.fisch === "zander" },
    { t: "warn", x: "Hecht: Bei schlechter Sicht ortet er Beute über die Seitenlinie. In trübem Wasser, in der Dämmerung und nachts deshalb dunkle, kontrastreiche Farben und Köder mit viel Druckwelle, im klaren Wasser dezente Naturfarben.", tipp: 48, wenn: (s) => s.fisch === "hecht" },
    { t: "unk", x: "Zu Köderfarben beim Hecht gibt es keine eigene Studie. Die Faustregel gilt sinngemäß.", wenn: (s) => s.fisch === "hecht" },
    { t: "ok", x: "Klares Wasser: Rot verschwindet mit der Tiefe zuerst und wirkt dann dunkel. Braun-trübes Wasser: Blau verschwindet zuerst, Gelb, Orange und Rot tragen weiter.", tipp: 34, wenn: (s) => s.wasser === "klar" || s.wasser === "braun" },
    { t: "warn", x: "Bei klarem Wasser sieht der Fisch den Köder genau. Natürliche, unauffällige Farben wirken dann am wenigsten verdächtig; im trüben Wasser braucht es auffällige, kontrastreiche Farben.", tipp: 135, wenn: (s) => s.licht !== "nacht" },
    { t: "ok", x: "Braunes Moorwasser (Fachbegriff: Braunwasser, dystroph) färbt durch gelöste Huminstoffe. Sie schlucken Licht, vor allem Blau, statt es zu streuen. Das Wasser kann klar sein, ist aber dunkel.", quelle: "Recherche 2026-12", wenn: (s) => s.wasser === "braun" },
    { t: "ok", x: "Grünliches Wasser (Fachbegriff: Planktontrübung, nährstoffreich = eutroph) kommt von schwebenden Algen. Sie streuen das Licht und schlucken Blau und Rot, Grün bleibt am längsten übrig.", quelle: "Recherche 2026-12", wenn: (s) => s.wasser === "gruen" },
    { t: "ok", x: "Lehmiges Wasser (Fachbegriff: Schwebstofftrübung) kommt von Ton und Lehm, meist nach Regen oder bei Hochwasser. Die Teilchen streuen alle Farben, Farben verblassen, übrig bleibt der Hell-Dunkel-Kontrast.", quelle: "Recherche 2026-12", wenn: (s) => s.wasser === "lehmig" },
    { t: "ok", x: "In Algen- und Lehmtrübung entdeckt der Hecht Beute deutlich später als in braunem Moorwasser, weil Trübung das Licht streut und Moorwasser es nur schluckt.", quelle: "Studie Universität Lund", wenn: (s) => s.fisch === "hecht" && s.wasser !== "klar" },
    { t: "warn", x: "Wie Licht sich in braunem, grünem und lehmigem Wasser verhält, ist belegt. Welche Köderfarbe dort am besten fängt, hat keine Studie geprüft – das ist Anglerpraxis.", wenn: (s) => s.wasser !== "klar" },
    { t: "warn", x: "Nachts zählt der Umriss, kaum die Farbe. Eine Praxisregel sagt: dunkel gegen den helleren Himmel. Eine andere: hell mit Glitter und UV. Keine Studie entscheidet – am besten beides ausprobieren.", wenn: (s) => s.licht === "nacht" },
    { t: "warn", x: "Pink ist für den Barsch vor allem ein Rot-Ton plus Helligkeit. Es wirkt über Auffälligkeit.", wenn: (s, ids) => ids.includes("C21") },
    { t: "warn", x: "„UV-aktiv“ heißt: Der Köder wandelt UV-Licht in sichtbares Leuchten um. Da die Fische keine UV-Sehzellen haben, wirkt das vermutlich über die zusätzliche Helligkeit.", wenn: (s, ids) => ids.some((id) => UV.includes(id)) },
    { t: "unk", x: "UV ist nachts zu aggressiv und eher etwas für die Dämmerung. Steht auf einer Köderpackung, nicht geprüft.", wenn: (s, ids) => s.licht === "nacht" && ids.some((id) => UV.includes(id)) },
    { t: "warn", x: "Die Faustregel nach Licht und Wasser stammt aus der Anglerpraxis, ohne Studie, passt aber weitgehend zur Wissenschaft." },
    { t: "unk", x: "Praxis: Kurze Zupfer, aber nichts hängt → erst die Farbe wechseln, Form behalten." },
    { t: "unk", x: "Praxis: Notieren, welche Farbe bei welchem Licht und Wasser Zupfer oder Fische gebracht hat." }
  ];
  const ORDER = { ok: 0, warn: 1, unk: 2 };

  const TAG = { ok: ["belegt", "fw-ok"], warn: ["teilweise", "fw-warn"], unk: ["unbelegt", "fw-unk"] };
  const LABEL = { sonne: "Sonne", wolken: "Wolken", daemmerung: "Dämmerung", nacht: "Nacht", klar: "klares Wasser", gruen: "grünliches Wasser", lehmig: "lehmiges Wasser", braun: "braunes Moorwasser" };
  const DEFAULT = { licht: "wolken", wasser: "lehmig", fisch: "barsch" };
  const STORE_KEY = "angelwissen-farbwahl";

  let state = { ...DEFAULT };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && saved.licht && saved.wasser && saved.fisch) state = saved;
    if (state.wasser === "trueb") state.wasser = "lehmig"; // frühere Option "Trüb"
  } catch (e) { /* ohne Speicher weiter */ }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tag = (t) => `<span class="fw-tag ${TAG[t][1]}">${TAG[t][0]}</span>`;
  // Belegtes zuerst, dann teilweise, dann unbelegt.
  const noteList = (items) => `<ul class="fw-notes">${items.slice().sort((a, b) => ORDER[a.t] - ORDER[b.t]).map((r) =>
    `<li>${tag(r.t)}<span>${esc(r.x)}${r.tipp || r.quelle ? ` <small class="fw-quelle">${r.tipp ? `Tipp Nr. ${r.tipp}` : esc(r.quelle)}</small>` : ""}</span></li>`).join("")}</ul>`;

  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* egal */ } }

  function renderSteps() {
    return QUESTIONS.map((q, i) => `
      <div class="fw-step">
        <p class="section-kicker">${i + 1} · ${esc(q.title)}</p>
        <div class="fw-opts fw-opts-${q.key}" data-q="${q.key}">
          ${q.options.map(([v, label, hint, fach]) => `<button class="fw-opt" type="button" data-v="${v}" aria-pressed="${state[q.key] === v}"><b>${esc(label)}</b><small>${esc(hint)}</small>${fach ? `<small class="fw-fach">(Fachbegriff: ${esc(fach)})</small>` : ""}</button>`).join("")}
        </div>
      </div>`).join("");
  }

  function renderResult() {
    const c = caseFor(state.licht, state.wasser);
    const ids = c.lures.map(([id]) => id);
    const lures = c.lures.map(([id, why]) => {
      const L = LURES[id];
      return `<div class="fw-lure">${BILD(id, esc(L.farbe))}<span class="fw-farbe">${esc(L.farbe)}</span><span class="fw-why">${esc(why)}</span></div>`;
    }).join("");
    const passend = RULES.filter((r) => !r.wenn || r.wenn(state, ids));
    return `
      <p class="section-kicker">${LABEL[state.licht]} · ${LABEL[state.wasser]} · ${FISH[state.fisch]}</p>
      <div class="fw-rule">
        <p class="fw-label">Faustregel nach Licht und Wasser</p>
        <p>${esc(c.rule)}</p>
      </div>
      <p class="fw-label">Farben, die passen können (Reihenfolge ohne Wertung)</p>
      <div class="fw-lures">${lures}</div>
      <div class="fw-fish"><p class="fw-label">Was bei dieser Auswahl gilt</p>${noteList(passend)}</div>`;
  }

  const GRUPPEN = [
    ["☀️ Sonne · klares Wasser", [["sonne", "klar"]]],
    ["☁️ Wolken · klares Wasser", [["wolken", "klar"]]],
    ["☀️ Sonne · lehmiges Wasser", [["sonne", "lehmig"]]],
    ["☁️ Wolken · lehmiges Wasser", [["wolken", "lehmig"]]],
    ["🟢 Grünliches Algenwasser (Sonne oder Wolken)", [["wolken", "gruen"]]],
    ["🟤 Braunes Moorwasser (Sonne oder Wolken)", [["wolken", "braun"]]],
    ["🌆 Dämmerung", [["daemmerung", "klar"], ["daemmerung", "lehmig"]]],
    ["🌙 Nacht", [["nacht", "klar"]]]
  ];

  // Übersicht: jede Farbe mit "gut bei" und kurzer Begründung aus der Empfehlung.
  function renderUebersicht() {
    const benutzt = new Set();
    const html = GRUPPEN.map(([titel, faelle]) => {
      const eintraege = [];
      faelle.forEach(([l, w]) => caseFor(l, w).lures.forEach(([id, why]) => {
        if (eintraege.some((e) => e.id === id)) return;
        const wann = l === "nacht" ? "Nacht"
          : w === "braun" ? "braunem Moorwasser, Sonne oder Wolken"
          : w === "gruen" ? "grünlichem Algenwasser, Sonne oder Wolken"
          : `${LABEL[l]}, ${LABEL[w]}`;
        eintraege.push({ id, why, wann });
      }));
      eintraege.forEach((e) => benutzt.add(e.id));
      return `<p class="fw-label">${esc(titel)}</p><div class="fw-lures fw-lures-klein">${eintraege.map((e) =>
        `<div class="fw-lure">${BILD(e.id, esc(LURES[e.id].farbe))}<span class="fw-farbe">${esc(LURES[e.id].farbe)}</span><span class="fw-wann">Gut bei: ${esc(e.wann)}</span><span class="fw-why">${esc(e.why)}</span></div>`).join("")}</div>`;
    }).join("");
    const rest = Object.keys(LURES).filter((id) => !benutzt.has(id));
    return html + (rest.length ? `<p class="fw-label">Bisher ohne Empfehlung</p><div class="fw-lures fw-lures-klein">${rest.map((id) =>
      `<div class="fw-lure">${BILD(id, esc(LURES[id].farbe))}<span class="fw-farbe">${esc(LURES[id].farbe)}</span><span class="fw-why">Noch keiner Situation zugeordnet.</span></div>`).join("")}</div>` : "");
  }

  function render() {
    const root = document.getElementById("farbwahl-root");
    if (!root) return;
    root.innerHTML = `
      ${renderSteps()}
      <div class="fw-result" aria-live="polite">${renderResult()}</div>
      <details class="fw-details">
        <summary>Alle Farben nach Licht und Wasser</summary>
        ${renderUebersicht()}
        <p class="fw-muted">Gezeichnete Farbmuster deiner Köder, keine Fotos.</p>
      </details>
      <p class="fw-muted">Stand Dezember 2026</p>`;
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".fw-opt");
    if (!button) return;
    const group = button.closest(".fw-opts");
    if (!group) return;
    state[group.dataset.q] = button.dataset.v;
    save();
    render();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
