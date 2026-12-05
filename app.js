(() => {
  "use strict";

  const CACHE_PREFIX = "angelwissen-shell-";
  let appVersion = "…";
  const LAST_FILTERS_KEY = "angelwissen:last-filters";
  const BUNDESLAND_KEY = "angelwissen:bundesland";

  // Redaktionelle Rangfolge nach Bekanntheitsgrad bei Angler:innen in
  // Deutschland - dient nur als zweites Sortierkriterium im Fische-Grid
  // (nach Dringlichkeit), damit z.B. Hecht/Karpfen vor Quappe/Koppe stehen.
  // Nicht recherchiert, frei umsortierbar.
  const FISCH_BEKANNTHEIT = [
    "Hecht", "Karpfen", "Zander", "Flussbarsch", "Aal", "Bachforelle",
    "Regenbogenforelle", "Europäischer Wels", "Schleie", "Brassen",
    "Rotauge", "Döbel", "Karausche", "Rotfeder", "Barbe", "Äsche",
    "Bachsaibling", "Rapfen", "Huchen", "Nase", "Quappe", "Elritze",
    "Koppe", "Schwarzer Zwergwels", "Stör", "Schwarzmundgrundel"
  ];

  const state = {
    pool: [],
    position: 0,
    selectedFilters: [],
    registration: null,
    deferredInstallPrompt: null,
    activeTab: "angelwissen",
    wakeLock: null,
    bundesland: "Rheinland-Pfalz",
    selectedFischart: null
  };

  const elements = {
    settingsButton: document.querySelector("#settings-button"),
    settingsDialog: document.querySelector("#settings-dialog"),
    settingsCloseButton: document.querySelector("#settings-close-button"),
    settingsDoneButton: document.querySelector("#settings-done-button"),
    installButton: document.querySelector("#install-button"),
    appVersion: document.querySelector("#app-version"),
    viewHome: document.querySelector("#view-home"),
    viewTip: document.querySelector("#view-tip"),
    filterContainers: {
      fischart: document.querySelector("#filter-fischart"),
      fischgruppe: document.querySelector("#filter-fischgruppe"),
      fischfamilie: document.querySelector("#filter-fischfamilie"),
      allgemein: document.querySelector("#filter-allgemein"),
      gewaessertyp: document.querySelector("#filter-gewaessertyp"),
      kategorie: document.querySelector("#filter-kategorie")
    },
    filterResult: document.querySelector("#filter-result"),
    resetFiltersButton: document.querySelector("#reset-filters-button"),
    showTipsButton: document.querySelector("#show-tips-button"),
    tipBackButton: document.querySelector("#tip-back-button"),
    tipProgress: document.querySelector("#tip-progress"),
    sessionLabel: document.querySelector("#session-label"),
    tipContext: document.querySelector("#tip-context"),
    tipText: document.querySelector("#tip-text"),
    tipCategories: document.querySelector("#tip-categories"),
    tipWater: document.querySelector("#tip-water"),
    tipSource: document.querySelector("#tip-source"),
    tipPruefstatus: document.querySelector("#tip-pruefstatus"),
    schonzeitHinweis: document.querySelector("#schonzeit-hinweis"),
    previousButton: document.querySelector("#previous-button"),
    randomButton: document.querySelector("#random-button"),
    nextButton: document.querySelector("#next-button"),
    toggleKategorieButton: document.querySelector("#toggle-kategorie-button"),
    tabButtons: document.querySelectorAll(".tab-button"),
    tabAngelwissen: document.querySelector("#tab-angelwissen"),
    tabKnoten: document.querySelector("#tab-knoten"),
    tabFische: document.querySelector("#tab-fische"),
    tabSchonzeit: document.querySelector("#tab-schonzeit"),
    tabFarbwahl: document.querySelector("#tab-farbwahl"),
    knotenProgress: document.querySelector("#knoten-progress"),
    knotenScroller: document.querySelector("#knoten-scroller"),
    knotenPrevButton: document.querySelector("#knoten-prev-button"),
    knotenNextButton: document.querySelector("#knoten-next-button"),
    viewFischeGrid: document.querySelector("#view-fische-grid"),
    viewFischDetail: document.querySelector("#view-fisch-detail"),
    fischartenGrid: document.querySelector("#fischarten-grid"),
    fischDetailBackButton: document.querySelector("#fisch-detail-back-button"),
    fischDetailBildFrame: document.querySelector("#fisch-detail-bild-frame"),
    fischDetailBild: document.querySelector("#fisch-detail-bild"),
    fischDetailBildnachweis: document.querySelector("#fisch-detail-bildnachweis"),
    fischDetailIcon: document.querySelector("#fisch-detail-icon"),
    fischDetailFamilie: document.querySelector("#fisch-detail-familie"),
    fischDetailName: document.querySelector("#fisch-detail-name"),
    fischDetailStatus: document.querySelector("#fisch-detail-status"),
    fischDetailZusammenfassung: document.querySelector("#fisch-detail-zusammenfassung"),
    fischErkennungsmerkmale: document.querySelector("#fisch-erkennungsmerkmale"),
    fischVerwechslung: document.querySelector("#fisch-verwechslung"),
    fischSchonzeitKarten: document.querySelector("#fisch-schonzeit-karten"),
    fischFangwissenToggle: document.querySelector("#fisch-fangwissen .fisch-akkordeon-toggle"),
    fischFangwissenTeaser: document.querySelector("#fisch-fangwissen-teaser"),
    fischFangwissenBody: document.querySelector("#fisch-fangwissen-body"),
    fischVerzehrToggle: document.querySelector("#fisch-verzehr .fisch-akkordeon-toggle"),
    fischVerzehrTeaser: document.querySelector("#fisch-verzehr-teaser"),
    fischVerzehrBody: document.querySelector("#fisch-verzehr-body"),
    fischInteressantToggle: document.querySelector("#fisch-interessant .fisch-akkordeon-toggle"),
    fischInteressantTeaser: document.querySelector("#fisch-interessant-teaser"),
    fischInteressantBody: document.querySelector("#fisch-interessant-body"),
    fischTippsHeading: document.querySelector("#fisch-tipps-heading"),
    fischTippsToggle: document.querySelector("#fisch-tipps .fisch-akkordeon-toggle"),
    fischTippsTeaser: document.querySelector("#fisch-tipps-teaser"),
    fischTippsBody: document.querySelector("#fisch-tipps-body"),
    fischTippsEmpty: document.querySelector("#fisch-tipps-empty"),
    fischTippsButton: document.querySelector("#fisch-tipps-button"),
    bundeslandSelect: document.querySelector("#bundesland-select"),
    bundeslandSelectFisch: document.querySelector("#bundesland-select-fisch"),
    schonzeitListe: document.querySelector("#schonzeit-liste"),
    schonzeitSuche: document.querySelector("#schonzeit-suche"),
    schonzeitChips: document.querySelector("#schonzeit-chips"),
    schonzeitAnzahl: document.querySelector("#schonzeit-anzahl"),
    schonzeitGanzjaehrig: document.querySelector("#schonzeit-ganzjaehrig")
  };

  // Merkt sich die Fischkarte, ueber die das Detail geoeffnet wurde, damit der
  // Zurueck-Weg wieder an derselben Stelle im Grid landet.
  let letzteFischkarte = null;

  const filterOptions = {
    fischart: SPECIES.map((species) => ({ value: species.id, label: species.id })),
    fischgruppe: FISCHGRUPPEN.map((value) => ({ value, label: value })),
    fischfamilie: FISCHFAMILIEN.map((value) => ({ value, label: value })),
    allgemein: [{ value: "Allgemein", label: "Allgemein" }],
    gewaessertyp: GEWAESSERTYPEN.map((value) => ({ value, label: value })),
    kategorie: KATEGORIEN.map((value) => ({ value, label: value }))
  };

  function toggleKategorieVisibility(forceExpanded) {
    const expanded = forceExpanded !== undefined
      ? forceExpanded
      : elements.filterContainers.kategorie.hidden;
    elements.filterContainers.kategorie.hidden = !expanded;
    elements.toggleKategorieButton.textContent = expanded ? "Kategorien ausblenden" : "Kategorien anzeigen";
  }

  function isSelected(type, value) {
    return state.selectedFilters.some((filter) => filter.type === type && filter.value === value);
  }

  function persistFilters() {
    try {
      localStorage.setItem(LAST_FILTERS_KEY, JSON.stringify(state.selectedFilters));
    } catch (error) {
      console.warn("Filter konnten nicht gespeichert werden", error);
    }
  }

  function persistBundesland() {
    try {
      localStorage.setItem(BUNDESLAND_KEY, state.bundesland);
    } catch (error) {
      console.warn("Bundesland konnte nicht gespeichert werden", error);
    }
  }

  function restoreBundesland() {
    try {
      const saved = localStorage.getItem(BUNDESLAND_KEY);
      if (BUNDESLAND_REIHENFOLGE.includes(saved)) state.bundesland = saved;
    } catch (error) {
      state.bundesland = "Rheinland-Pfalz";
    }
    elements.bundeslandSelect.value = state.bundesland;
    elements.bundeslandSelectFisch.value = state.bundesland;
  }

  function setBundesland(value) {
    if (!BUNDESLAND_REIHENFOLGE.includes(value)) return;
    state.bundesland = value;
    persistBundesland();
    elements.bundeslandSelect.value = value;
    elements.bundeslandSelectFisch.value = value;
    renderFischartenGrid();
    renderSchonzeitOverview();

    if (state.selectedFischart && !elements.viewFischDetail.hidden) {
      const fisch = findFischwissen(state.selectedFischart);
      letzteFischkarte = elements.fischartenGrid.querySelector(`[data-species-id="${CSS.escape(state.selectedFischart)}"]`);
      renderFischDetailStatus(fisch);
      renderSchonzeitenGruppiert(fisch.schonzeitenFischart);
    }
  }

  function toggleFilter(type, value) {
    if (isSelected(type, value)) {
      state.selectedFilters = state.selectedFilters.filter((filter) => {
        return filter.type !== type || filter.value !== value;
      });
    } else {
      state.selectedFilters.push({ type, value });
    }
    persistFilters();
    renderFilterPanel();
  }

  function renderFilterPanel() {
    Object.entries(filterOptions).forEach(([type, options]) => {
      const container = elements.filterContainers[type];
      container.innerHTML = "";
      options.forEach((option) => {
        const active = isSelected(type, option.value);
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `filter-chip${active ? " active" : ""}`;
        chip.textContent = option.label;
        chip.setAttribute("aria-pressed", String(active));
        chip.addEventListener("click", () => toggleFilter(type, option.value));
        container.appendChild(chip);
      });
    });
    const count = poolForFilters(ANGELWISSEN_ENTRIES, state.selectedFilters).length;
    elements.filterResult.classList.toggle("empty", count === 0);
    elements.filterResult.textContent = count === 0 ? "0 Tipps – wähle andere Filter" : `${count} Tipps`;
  }

  function showView(name) {
    elements.viewHome.hidden = name !== "home";
    elements.viewTip.hidden = name !== "tip";
  }

  function showTab(tab) {
    state.activeTab = tab;
    elements.tabAngelwissen.hidden = tab !== "angelwissen";
    elements.tabKnoten.hidden = tab !== "knoten";
    elements.tabFische.hidden = tab !== "fische";
    elements.tabSchonzeit.hidden = tab !== "schonzeit";
    elements.tabFarbwahl.hidden = tab !== "farbwahl";
    elements.tabButtons.forEach((button) => {
      const aktiv = button.dataset.tab === tab;
      button.classList.toggle("active", aktiv);
      button.setAttribute("aria-selected", String(aktiv));
      // Rovierender Tabstopp: nur der aktive Tab liegt in der Tab-Reihenfolge,
      // zwischen den Tabs wird mit den Pfeiltasten gewechselt.
      button.tabIndex = aktiv ? 0 : -1;
    });
    if (tab === "knoten") {
      renderKnotenCards();
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }

  // ---------- Schonzeit ----------

  // Eine reine Artentabelle verschweigt die gewaesserbezogenen Regeln. In RLP
  // sind die oft entscheidender als die Artenschonzeit, im Saarland kommen
  // Nachtangel- und Koederverbote dazu.
  const SCHONZEIT_HINWEIS = {
    "Rheinland-Pfalz": "Zusätzlich gelten gewässerbezogene Schonzeiten: Frühjahrsschonzeit 15.04.–31.05. auf einer festen Gewässerliste (Kunstköder außer künstlicher Fliege verboten) und Winterschonzeit 15.10.–15.03. auf allen übrigen offenen Gewässern – dort ist jeglicher Fischfang verboten. Eine leere Schonzeit unten heißt also nicht „ganzjährig erlaubt“.",
    "Nordrhein-Westfalen": "Die Äsche ist zusätzlich in Gewässerabschnitten ganzjährig geschont, die die oberste Fischereibehörde festlegt. Gewässer- und Vereinsordnungen können weiter gehen als die Landesverordnung.",
    "Saarland": "Zusätzlich gelten Nachtangelverbot (01.11.–31.03. 19–7 Uhr, 01.04.–31.10. 23–5 Uhr), Verbot gefärbter Maden, gefärbten Anfüttermaterials und von Zuckmückenlarven, Verbot lebender Köderfische sowie Verbot von gezieltem Catch & Release. Köderfische nur tot und nur aus demselben Gewässer.",
    "Baden-Württemberg": "Für den Bodensee gilt eine eigene Bodenseefischereiverordnung, die hier nicht abgebildet ist. Die Fischereibehörde kann Schonzeiten und Mindestmaße per Allgemeinverfügung erweitern.",
    "Bayern": "Die Bezirke können per Bezirksfischereiverordnung abweichende Schonzeiten und Schonmaße festlegen. Fische von Arten, die nicht in der Liste stehen (z. B. Schwarzmundgrundel), dürfen nicht wieder ausgesetzt werden.",
    "Berlin": "Acht Wochen nach einem Besatz mit maßigen Fischen ist das Angeln auf die besetzte Art verboten.",
    "Brandenburg": "Mit der Handangel höchstens 3 Aale pro Fangtag. Kunstköder mit feststehenden Mehrfachhaken und Schleppangeln vom Boot unter Segel oder Motor sind verboten. Hegepläne können strengere Regeln setzen.",
    "Bremen": "Vom 01.02. bis 15.05. sind Spinnfischen (Blinker, Twister) und Angeln mit Köderfisch oder Fischfetzen verboten. Köderfische nur aus dem Gewässersystem selbst. Höchstens zwei Ruten.",
    "Hamburg": "Für viele Arten gilt ein Entnahmefenster: zu kleine und zu große Fische zurücksetzen. Während der Zanderschonzeit kein Angeln mit Kunstködern oder toten Köderfischen (Ausnahmen: Strömungsbereich der Elbe, obere Bille und Alster, Fliegenfischen).",
    "Hessen": "Für viele Arten gilt ein Entnahmefenster (Mindest- und Höchstmaß): zu große Fische müssen ebenfalls zurück. Pächter dürfen Schonzeiten verlängern und Maße erhöhen, aber nicht lockern.",
    "Mecklenburg-Vorpommern": "Nur Binnengewässer; für Bodden und Küste gilt die Küstenfischereiverordnung. Hecht und Zander haben im Binnenland keine landesweite Schonzeit, oft aber nach Gewässerordnung.",
    "Niedersachsen": "Nur Binnengewässer; für die Küste gilt eine eigene Verordnung. Viele Vereine und Pächter setzen zusätzliche Schonzeiten, etwa für Karpfen oder Barsch.",
    "Sachsen": "Hegepläne und Gewässerordnungen der Verbände können zusätzliche Regeln setzen.",
    "Sachsen-Anhalt": "Beim Friedfischangeln nur Einzelhaken und keine Köderfische, Fetzen oder Raubfisch-Kunstköder; in der Salmonidenregion kein Friedfischangeln.",
    "Schleswig-Holstein": "Nur Binnengewässer; für Ostsee und Nordsee gilt die Küstenfischereiverordnung. Untermaßige oder geschonte Fische sofort zurücksetzen.",
    "Thüringen": "Grundlage ist die Ausführungsverordnung von 2020. Regenbogenforelle und Bachsaibling haben keine landesweite Regel mehr; Gewässerordnungen können sie regeln."
  };

  function renderSchonzeitOverview() {
    const hinweis = SCHONZEIT_HINWEIS[state.bundesland] || "";
    const datum = RECHERCHE_DATUM[state.bundesland] || "";
    document.querySelectorAll(".rechtshinweis-kurz").forEach((zeile) => {
      zeile.textContent = datum ? `Ohne Gewähr · recherchiert am ${datum}` : "Ohne Gewähr";
    });
    elements.schonzeitHinweis.textContent = `Orientierung, keine Rechtsauskunft, ohne Gewähr. Momentaufnahme: Die Angaben entsprechen der Landesverordnung (${state.bundesland}), recherchiert am ${datum}, und können sich jederzeit ändern. Vor dem Angeln amtliche Landesverordnung und Gewässer-/Vereinsordnung prüfen. ${hinweis}`.trim();

    renderSchonzeitListe();
  }

  let schonzeitFilter = "alle";

  function schonzeitSuchtext(text) {
    return String(text).toLocaleLowerCase("de-DE").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");
  }

  // Jahresübersicht: eine Karte je Art, Suche und Filter oben, ganzjährig
  // geschonte Arten gesammelt und zugeklappt am Ende.
  function renderSchonzeitListe() {
    const suche = schonzeitSuchtext(elements.schonzeitSuche.value.trim());
    const heute = new Date();
    const gruppen = schonzeitenFuerBundesland(state.bundesland);
    let gesamt = 0;
    let treffer = 0;
    const ganzjaehrig = [];
    const html = gruppen.map(({ gruppe, eintraege }) => {
      gesamt += eintraege.length;
      const passend = eintraege
        .filter((entry) => !suche || schonzeitSuchtext(entry.fischart).includes(suche))
        .filter((entry) => {
          if (schonzeitFilter === "jetzt") return schonzeitAktiv(entry.schonzeit, heute);
          if (schonzeitFilter === "mit") return schonzeitBereich(entry.schonzeit).typ !== "keine";
          return true;
        });
      treffer += passend.length;
      const normal = passend.filter((entry) => {
        if (schonzeitBereich(entry.schonzeit).typ !== "ganz") return true;
        ganzjaehrig.push(entry);
        return false;
      });
      if (!normal.length) return "";
      return `<p class="sz-gruppe">${szEsc(gruppe)}</p>${normal.map((entry) => schonzeitKarteHtml(entry, { name: entry.fischart, datum: heute })).join("")}`;
    }).join("");
    elements.schonzeitListe.innerHTML = html ? html + SZ_LEGENDE_HTML : (ganzjaehrig.length ? "" : `<p class="sz-leer">Keine Art gefunden.</p>`);
    elements.schonzeitAnzahl.textContent = `${treffer} von ${gesamt} Arten · ${state.bundesland}`;
    const box = elements.schonzeitGanzjaehrig;
    box.hidden = ganzjaehrig.length === 0;
    box.querySelector("summary").textContent = `Ganzjährig geschont (${ganzjaehrig.length})`;
    box.querySelector("ul").innerHTML = ganzjaehrig.map((entry) => {
      const zusatz = entry.schonzeit.replace(/^ganzjährig geschont\s*/i, "");
      return `<li>${szEsc(entry.fischart)}${zusatz ? ` <small>${szEsc(zusatz)}</small>` : ""}</li>`;
    }).join("");
    if (suche && ganzjaehrig.length && !html) box.open = true;
  }

  // ---------- Fische ----------

  function findFischwissen(speciesId) {
    return FISCHWISSEN.find((fisch) => fisch.id === speciesId);
  }

  function schonzeitenEintraegeFuerFisch(fisch) {
    return SCHONZEITEN_ENTRIES.filter((entry) => fisch.schonzeitenFischart.includes(entry.fischart));
  }

  function istFischGeschont(fisch, datum = new Date()) {
    return schonzeitenEintraegeFuerFisch(fisch).some((entry) => {
      return entry.bundesland === state.bundesland && schonzeitAktiv(entry.schonzeit, datum);
    });
  }

  function laichtFisch(fisch, monat = new Date().getMonth()) {
    return schonzeitenEintraegeFuerFisch(fisch).some((entry) => laichzeitMonate(entry.laichzeit)[monat]);
  }

  function renderFischDetailStatus(fisch) {
    const meldungen = [];
    if (istFischGeschont(fisch)) meldungen.push(`Ist gerade geschont (${state.bundesland})`);
    if (laichtFisch(fisch)) meldungen.push("Laicht gerade");
    elements.fischDetailStatus.innerHTML = "";
    meldungen.forEach((meldung) => {
      const status = document.createElement("span");
      status.className = meldung.startsWith("Ist gerade geschont") ? "geschont" : "laicht";
      status.textContent = meldung;
      elements.fischDetailStatus.appendChild(status);
    });
    elements.fischDetailStatus.hidden = meldungen.length === 0;
  }

  function dringlichkeitswert(fisch) {
    return (istFischGeschont(fisch) ? 2 : 0) + (laichtFisch(fisch) ? 1 : 0);
  }

  function renderFischartenGrid() {
    elements.fischartenGrid.innerHTML = "";
    const bekanntheitsRang = (fisch) => {
      const rang = FISCH_BEKANNTHEIT.indexOf(fisch.id);
      return rang === -1 ? FISCH_BEKANNTHEIT.length : rang;
    };
    FISCHWISSEN.slice()
      .sort((a, b) => dringlichkeitswert(b) - dringlichkeitswert(a) || bekanntheitsRang(a) - bekanntheitsRang(b))
      .forEach((fisch) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fischart-card fischart-card-bild";
      button.dataset.speciesId = fisch.id;

      const thumb = document.createElement("span");
      thumb.className = "fischart-card-thumb";
      if (istFischGeschont(fisch)) {
        const marker = document.createElement("span");
        marker.className = "fischart-card-marker geschont";
        marker.setAttribute("role", "img");
        marker.setAttribute("aria-label", `Gerade geschont in ${state.bundesland}`);
        thumb.appendChild(marker);
      }
      if (laichtFisch(fisch)) {
        const marker = document.createElement("span");
        marker.className = "fischart-card-marker laicht";
        marker.setAttribute("role", "img");
        marker.setAttribute("aria-label", "Laicht gerade");
        thumb.appendChild(marker);
      }
      if (fisch.bild) {
        const image = document.createElement("img");
        image.src = fisch.bild;
        image.alt = "";
        image.loading = "lazy";
        thumb.appendChild(image);
      } else {
        thumb.classList.add("fischart-card-thumb-fallback");
        const fallback = document.createElement("span");
        fallback.setAttribute("aria-hidden", "true");
        fallback.textContent = "?";
        thumb.appendChild(fallback);
      }
      button.appendChild(thumb);

      const name = document.createElement("span");
      name.className = "fischart-card-name";
      name.textContent = fisch.id;
      button.appendChild(name);

      button.addEventListener("click", () => { showFischDetail(fisch.id, button); merke({ tab: "fische", fisch: fisch.id }); });
      elements.fischartenGrid.appendChild(button);
    });
  }

  function renderSchonzeitenGruppiert(fischartListe) {
    if (fischartListe.length === 0) {
      elements.fischSchonzeitKarten.innerHTML = `<p class="sz-leer">Noch nicht recherchiert.</p>`;
      return;
    }
    const gruppen = schonzeitenGruppiertFuerFischarten(fischartListe);
    const mehrereVarianten = gruppen.length > 1;
    const karten = gruppen.map(({ fischart, eintraege }) => {
      const entry = eintraege[BUNDESLAND_REIHENFOLGE.indexOf(state.bundesland)];
      const name = mehrereVarianten ? fischart : "";
      if (!entry) {
        return `<div class="sz-card">${name ? `<div class="sz-head"><span class="sz-name">${szEsc(name)}</span></div>` : ""}<p class="sz-facts">Keine landesweite Einzelregel gefunden – lokale Gewässerordnung kann abweichen.</p></div>`;
      }
      return schonzeitKarteHtml(entry, { name });
    }).join("");
    elements.fischSchonzeitKarten.innerHTML = karten + SZ_LEGENDE_HTML;
  }

  function toggleFischAkkordeon(toggleButton, body) {
    const expanded = toggleButton.getAttribute("aria-expanded") === "true";
    toggleButton.setAttribute("aria-expanded", String(!expanded));
    body.hidden = expanded;
  }

  function tipTeaser(infoText) {
    const match = infoText.match(/^.*?[.!?](?=\s|$)/);
    const first = (match ? match[0] : infoText).trim();
    return first.length > 140 ? `${first.slice(0, 140).trim()}…` : first;
  }

  function tipPreview(entry) {
    return entry.leitsatz || tipTeaser(entry.info);
  }

  // FangWissenText besteht aus einem Label pro Zeile ("Standort: ...",
  // "Technik – Faulenzer-Methode: ..."). Das Label vor dem ersten Doppelpunkt
  // wird als eigenes Element ausgezeichnet, damit es fett dargestellt werden
  // kann - mit textContent allein waere das nicht moeglich.
  // Stichpunkttext mit "Label:" je Zeile - genutzt von "Wissen zum Fang" und "Verzehr".
  function renderLabelLines(container, text) {
    container.innerHTML = "";
    (text || "").split("\n").forEach((line) => {
      const match = line.match(/^([^:]+:)\s*(.*)$/);
      const row = document.createElement("p");
      row.className = "fisch-fangwissen-line";
      if (match) {
        const label = document.createElement("strong");
        label.textContent = match[1];
        row.appendChild(label);
        row.appendChild(document.createTextNode(` ${match[2]}`));
      } else {
        row.textContent = line;
      }
      container.appendChild(row);
    });
  }

  function showFischDetail(speciesId, triggerButton) {
    const fisch = findFischwissen(speciesId);
    if (!fisch) return;

    letzteFischkarte = triggerButton
      || elements.fischartenGrid.querySelector(`[data-species-id="${CSS.escape(speciesId)}"]`)
      || null;
    state.selectedFischart = speciesId;

    elements.fischDetailName.textContent = fisch.id;
    elements.fischDetailFamilie.textContent = fisch.familie || "Fischart";
    elements.fischDetailZusammenfassung.textContent = fisch.zusammenfassung || "";
    elements.fischErkennungsmerkmale.textContent = fisch.erkennungsmerkmale || "—";
    elements.fischVerwechslung.textContent = fisch.verwechslung || "—";
    renderFischDetailStatus(fisch);

    if (fisch.bild) {
      elements.fischDetailBild.src = fisch.bild;
      elements.fischDetailBild.alt = fisch.id;
      elements.fischDetailBildnachweis.textContent = fisch.bildnachweis;
      elements.fischDetailBildnachweis.hidden = !fisch.bildnachweis;
      elements.fischDetailBildFrame.hidden = false;
      elements.fischDetailIcon.hidden = true;
    } else {
      elements.fischDetailBildFrame.hidden = true;
      elements.fischDetailIcon.hidden = false;
      elements.fischDetailIcon.textContent = "?";
    }

    elements.fischFangwissenTeaser.textContent = fisch.fangWissen.teaser;
    renderLabelLines(elements.fischFangwissenBody, fisch.fangWissen.text);
    elements.fischFangwissenToggle.setAttribute("aria-expanded", "false");
    elements.fischFangwissenBody.hidden = true;

    elements.fischVerzehrTeaser.textContent = fisch.verzehr.teaser;
    renderLabelLines(elements.fischVerzehrBody, fisch.verzehr.text);
    elements.fischVerzehrToggle.setAttribute("aria-expanded", "false");
    elements.fischVerzehrBody.hidden = true;

    elements.fischInteressantTeaser.textContent = fisch.interessantesWissen.teaser;
    elements.fischInteressantBody.textContent = fisch.interessantesWissen.text;
    elements.fischInteressantToggle.setAttribute("aria-expanded", "false");
    elements.fischInteressantBody.hidden = true;

    renderSchonzeitenGruppiert(fisch.schonzeitenFischart);
    renderFischTipps(fisch.tippsFischArt, fisch.zusatzTippsNr);
    elements.fischTippsToggle.setAttribute("aria-expanded", "false");
    elements.fischTippsBody.hidden = true;

    elements.viewFischeGrid.hidden = true;
    elements.viewFischDetail.hidden = false;

    // Ohne das hier startet die Detailseite auf der Scrollposition des Grids -
    // bei einer Art weit unten landet man mitten im Text statt beim Bild.
    window.scrollTo({ top: 0 });
    elements.fischDetailBackButton.focus({ preventScroll: true });
  }

  // Spickzettel: Tipps direkt im Steckbrief, nach Thema sortiert. Erst die Tipps
  // zu genau dieser Art, dann die fuer ihre Gruppe (Raub-/Friedfisch). Allgemeine
  // Tipps fuer alle Fische stehen nur auf der Tipps-Seite, sonst wiederholen sie sich ueberall.
  function renderFischTipps(tippsFischArt, zusatzTippsNr) {
    const liste = document.querySelector("#fisch-tipps-liste");
    liste.innerHTML = "";
    const eigene = tippsFischArt ? ANGELWISSEN_ENTRIES.filter((e) => e.fischArt === tippsFischArt) : [];
    const zusatz = (zusatzTippsNr || []).map((nr) => ANGELWISSEN_ENTRIES.find((e) => e.nr === nr)).filter(Boolean)
      .filter((e) => !eigene.includes(e));
    const gruppen = [...new Set(eigene.flatMap((e) => e.fischGruppe))];
    const gruppenTipps = ANGELWISSEN_ENTRIES.filter((e) => !e.fischArt && e.fischGruppe.length && e.fischGruppe.some((g) => gruppen.includes(g)));
    const anzahl = eigene.length + zusatz.length + gruppenTipps.length;
    elements.fischTippsHeading.textContent = anzahl ? `Tipps (${anzahl})` : "Tipps";
    elements.fischTippsTeaser.textContent = anzahl
      ? "Spickzettel zu Standort, Köder, Wetter und Technik."
      : "Noch keine Tipps hinterlegt.";

    if (!anzahl) {
      elements.fischTippsButton.hidden = true;
      elements.fischTippsEmpty.hidden = false;
      elements.fischTippsEmpty.textContent = "Für diese Fischart sind noch keine Tipps hinterlegt.";
      return;
    }
    elements.fischTippsEmpty.hidden = true;

    const block = (titel, eintraege) => {
      if (!eintraege.length) return;
      if (titel) {
        const h = document.createElement("h4"); h.className = "fisch-tipps-gruppe"; h.textContent = titel; liste.appendChild(h);
      }
      const ul = document.createElement("ul"); ul.className = "fisch-tipps-ul";
      eintraege.slice().sort((x, y) => (x.kategorie[0] || "").localeCompare(y.kategorie[0] || "", "de") || x.nr - y.nr)
        .forEach((e) => {
          // Kurz: Leitsatz; der volle Text klappt per Tipp auf.
          const li = document.createElement("li");
          const d = document.createElement("details");
          const sum = document.createElement("summary");
          if (e.kategorie[0]) { const k = document.createElement("span"); k.className = "fisch-tipp-thema"; k.textContent = e.kategorie[0]; sum.appendChild(k); }
          sum.appendChild(document.createTextNode(tipPreview(e)));
          const voll = document.createElement("p"); voll.className = "fisch-tipp-voll"; voll.textContent = e.info;
          d.append(sum, voll); li.appendChild(d); ul.appendChild(li);
        });
      liste.appendChild(ul);
    };
    block("", eigene.concat(zusatz));
    block(gruppen.length === 1 ? `Gilt für alle ${gruppen[0]}e` : "Gilt für die ganze Gruppe", gruppenTipps);

    elements.fischTippsButton.hidden = !tippsFischArt;
    elements.fischTippsButton.textContent = "Als Karten durchblättern";
    elements.fischTippsButton.dataset.speciesId = tippsFischArt || "";
  }

  function showFischartenGrid() {
    elements.viewFischDetail.hidden = true;
    elements.viewFischeGrid.hidden = false;
    if (letzteFischkarte && elements.fischartenGrid.contains(letzteFischkarte)) {
      letzteFischkarte.focus({ preventScroll: true });
      letzteFischkarte.scrollIntoView({ block: "center" });
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  function showSpeciesTips(speciesId) {
    state.selectedFilters = [{ type: "fischart", value: speciesId }];
    persistFilters();
    renderFilterPanel();
    showTab("angelwissen");
    startSession();
  }

  function startSession() {
    state.pool = poolForFilters(ANGELWISSEN_ENTRIES, state.selectedFilters);
    if (state.pool.length === 0) {
      elements.filterResult.classList.add("empty");
      elements.filterResult.textContent = "0 Tipps – wähle andere Filter";
      showView("home");
      return;
    }
    state.position = null;
    elements.sessionLabel.textContent = state.selectedFilters.length === 0
      ? "Alle Fischarten"
      : state.selectedFilters.map((filter) => filter.value).join(" · ");
    showView("tip");
    showRandomTip();
    merke({ tab: "angelwissen", view: "tip" });
  }

  function resetFilters() {
    state.selectedFilters = [];
    persistFilters();
    renderFilterPanel();
  }

  function restoreFilters() {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_FILTERS_KEY) || "[]");
      if (!Array.isArray(saved)) return;
      state.selectedFilters = saved.filter((filter) => {
        if (!filter || typeof filter !== "object") return false;
        const options = filterOptions[filter.type];
        return Array.isArray(options) && options.some((option) => option.value === filter.value);
      }).filter((filter, index, filters) => {
        return filters.findIndex((item) => item.type === filter.type && item.value === filter.value) === index;
      }).map((filter) => ({ type: filter.type, value: filter.value }));
    } catch (error) {
      state.selectedFilters = [];
    }
  }

  // Macht sichtbar, wie gut ein Tipp belegt ist. Ohne das sehen unbelegte
  // Eintraege genauso aus wie gut belegte.
  function pruefStatusText(entry) {
    const teile = [];
    // Fuer Leser formuliert: wie belastbar ist der Tipp? Interne Pruefvermerke bleiben intern.
    const score = Number(entry.pruefScore);
    if (!score) teile.push("Noch nicht überprüft");
    else if (score <= 5) teile.push("Praxiserfahrung, nicht belegt");
    else if (score <= 6) teile.push("Gilt nicht immer – hängt von der Situation ab");
    return teile.join(" · ");
  }

  function contextLabel(entry) {
    if (entry.fischArt) return entry.fischArt;
    if (entry.fischGruppe.length === 1) return `${entry.fischGruppe[0]} – allgemein`;
    return "Allgemein";
  }

  function renderTip() {
    if (state.pool.length === 0) return;
    const entry = state.pool[state.position];
    elements.tipProgress.textContent = `${state.position + 1} / ${state.pool.length}`;
    elements.tipContext.textContent = contextLabel(entry);
    elements.tipText.textContent = entry.info;
    elements.tipCategories.innerHTML = "";
    entry.kategorie.forEach((category) => {
      const chip = document.createElement("span");
      chip.className = "category-chip";
      chip.textContent = category;
      elements.tipCategories.appendChild(chip);
    });
    elements.tipWater.hidden = !entry.gewaessertyp;
    elements.tipWater.textContent = entry.gewaessertyp;
    const meta = [];
    if (entry.quelle) meta.push(entry.quelle);
    elements.tipSource.textContent = meta.join(" · ");

    const status = pruefStatusText(entry);
    elements.tipPruefstatus.hidden = !status;
    elements.tipPruefstatus.textContent = status;
  }

  function showRandomTip() {
    const anzahl = state.pool.length;
    if (anzahl === 0) return;
    if (anzahl === 1 || state.position === null) {
      state.position = Math.floor(Math.random() * anzahl);
    } else {
      // Offset aus 1..anzahl-1 statt frei wuerfeln: so kann derselbe Tipp nicht
      // direkt noch einmal erscheinen.
      const offset = 1 + Math.floor(Math.random() * (anzahl - 1));
      state.position = (state.position + offset) % anzahl;
    }
    renderTip();
  }

  function movePosition(offset) {
    if (state.pool.length === 0) return;
    const aktuell = state.position === null ? 0 : state.position;
    state.position = (aktuell + offset + state.pool.length) % state.pool.length;
    renderTip();
  }

  // ---------- Knotenfibel ----------

  let knotenCardsRendered = false;
  let knotenScrollTimer = null;

  function renderKnotenCards() {
    if (knotenCardsRendered) return;
    elements.knotenScroller.innerHTML = "";
    KNOTEN.forEach((knoten) => {
      const card = document.createElement("article");
      card.className = "knoten-card";

      const frame = document.createElement("div");
      frame.className = "knoten-image-frame";
      const image = document.createElement("img");
      image.src = knoten.bild;
      image.alt = `${knoten.name} – Schritt für Schritt`;
      image.loading = "lazy";
      frame.appendChild(image);
      card.appendChild(frame);

      const name = document.createElement("h3");
      name.className = "knoten-name";
      name.textContent = knoten.name;
      card.appendChild(name);

      const tragkraft = document.createElement("p");
      tragkraft.className = "knoten-tragkraft";
      tragkraft.textContent = `Tragkraft: ${knoten.tragkraft}`;
      card.appendChild(tragkraft);

      [["Vorteil", knoten.vorteil, "knoten-pro"], ["Nachteil", knoten.nachteil, "knoten-con"]]
        .forEach(([label, text, className]) => {
          const zeile = document.createElement("p");
          zeile.className = className;
          const stark = document.createElement("b");
          stark.textContent = `${label}:`;
          zeile.appendChild(stark);
          zeile.appendChild(document.createTextNode(` ${text}`));
          card.appendChild(zeile);
        });

      elements.knotenScroller.appendChild(card);
    });
    knotenCardsRendered = true;
    elements.knotenScroller.scrollTo({ left: 0 });
    updateKnotenProgress();
  }

  function currentKnotenIndex() {
    const scroller = elements.knotenScroller;
    if (!scroller.clientWidth) return 0;
    return Math.round(scroller.scrollLeft / scroller.clientWidth);
  }

  function updateKnotenProgress() {
    const index = Math.min(KNOTEN.length - 1, Math.max(0, currentKnotenIndex()));
    elements.knotenProgress.textContent = `${index + 1} / ${KNOTEN.length}`;
  }

  function scrollKnotenBy(direction) {
    const scroller = elements.knotenScroller;
    scroller.scrollBy({ left: direction * scroller.clientWidth, behavior: "smooth" });
  }

  let wakeLockAnfrageLaeuft = false;

  async function requestWakeLock() {
    if (!("wakeLock" in navigator)) return;
    if (state.wakeLock || wakeLockAnfrageLaeuft) return;
    wakeLockAnfrageLaeuft = true;
    try {
      const lock = await navigator.wakeLock.request("screen");
      // Waehrend des Wartens kann der Knoten-Tab laengst verlassen worden sein.
      // Dann sofort wieder freigeben, sonst bleibt der Bildschirm woanders an.
      if (state.activeTab !== "knoten" || document.visibilityState !== "visible") {
        lock.release().catch(() => {});
        return;
      }
      state.wakeLock = lock;
      lock.addEventListener("release", () => { state.wakeLock = null; });
    } catch (error) {
      console.warn("Wake Lock nicht verfügbar", error);
    } finally {
      wakeLockAnfrageLaeuft = false;
    }
  }

  function releaseWakeLock() {
    if (!state.wakeLock) return;
    state.wakeLock.release().catch(() => {});
    state.wakeLock = null;
  }

  // Liest die tatsaechlich aktive Cache-Version aus der Cache Storage statt
  // aus einer separat gepflegten Konstante - die lief in der Vergangenheit
  // wiederholt auseinander, weil sie beim Hochzaehlen von CACHE_NAME im
  // Service Worker vergessen wurde.
  async function currentCacheVersion() {
    if (!("caches" in window)) return appVersion;
    try {
      const keys = await caches.keys();
      const match = keys.find((key) => key.startsWith(CACHE_PREFIX));
      if (match) appVersion = match.slice(CACHE_PREFIX.length);
    } catch (error) {
      // appVersion bleibt beim zuletzt bekannten Wert
    }
    return appVersion;
  }

  async function openSettings() {
    elements.appVersion.textContent = await currentCacheVersion();
    elements.settingsDialog.showModal();
  }

  // Updates laufen still: Der neue Service Worker uebernimmt sofort (skipWaiting),
  // die neue Fassung erscheint beim naechsten Oeffnen der App. Kein Knopf, kein Neuladen mitten in der Nutzung.

  async function setupServiceWorker() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    try {
      // Installierte App: iOS und Android holen eine geöffnete App beim Wechsel
      // vom Startbildschirm nur aus dem Speicher zurück, ohne neu zu laden.
      // Darum beim Zurückkehren nach einer neuen Version fragen; übernimmt der
      // neue Service Worker, lädt die Seite einmal neu und zeigt den neuen Stand.
      const hatteVersion = Boolean(navigator.serviceWorker.controller);
      let neuGeladen = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hatteVersion || neuGeladen) return;
        neuGeladen = true;
        window.location.reload();
      });
      state.registration = await navigator.serviceWorker.register("./service-worker.js");
      const nachUpdateFragen = () => {
        if (document.visibilityState === "visible" && navigator.onLine !== false) state.registration.update().catch(() => {});
      };
      document.addEventListener("visibilitychange", nachUpdateFragen);
      window.addEventListener("focus", nachUpdateFragen);
      window.addEventListener("online", nachUpdateFragen);
      setInterval(nachUpdateFragen, 30 * 60 * 1000);
      await navigator.serviceWorker.ready;
    } catch (error) {
      console.warn("Service worker registration failed", error);
    }
  }

  function wireEvents() {
    elements.bundeslandSelect.addEventListener("change", () => setBundesland(elements.bundeslandSelect.value));
    elements.bundeslandSelectFisch.addEventListener("change", () => setBundesland(elements.bundeslandSelectFisch.value));
    elements.schonzeitSuche.addEventListener("input", renderSchonzeitListe);
    elements.schonzeitChips.addEventListener("click", (event) => {
      const chip = event.target.closest("button[data-filter]");
      if (!chip) return;
      schonzeitFilter = chip.dataset.filter;
      elements.schonzeitChips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
      renderSchonzeitListe();
    });
    elements.settingsButton.addEventListener("click", openSettings);
    elements.settingsCloseButton.addEventListener("click", () => elements.settingsDialog.close());
    elements.settingsDoneButton.addEventListener("click", () => elements.settingsDialog.close());
    elements.resetFiltersButton.addEventListener("click", resetFilters);
    elements.showTipsButton.addEventListener("click", startSession);
    elements.tipBackButton.addEventListener("click", () => (history.state && history.state.view === "tip" ? history.back() : showView("home")));
    elements.previousButton.addEventListener("click", () => movePosition(-1));
    elements.randomButton.addEventListener("click", showRandomTip);
    elements.nextButton.addEventListener("click", () => movePosition(1));

    elements.toggleKategorieButton.addEventListener("click", () => toggleKategorieVisibility());
    const tabListe = Array.from(elements.tabButtons);
    tabListe.forEach((button, index) => {
      button.addEventListener("click", () => { showTab(button.dataset.tab); merke({ tab: button.dataset.tab }); });
      button.addEventListener("keydown", (event) => {
        const schritt = { ArrowRight: 1, ArrowLeft: -1, Home: null, End: null };
        if (!(event.key in schritt)) return;
        event.preventDefault();
        let ziel;
        if (event.key === "Home") ziel = 0;
        else if (event.key === "End") ziel = tabListe.length - 1;
        else ziel = (index + schritt[event.key] + tabListe.length) % tabListe.length;
        showTab(tabListe[ziel].dataset.tab);
        tabListe[ziel].focus();
      });
    });
    elements.knotenPrevButton.addEventListener("click", () => scrollKnotenBy(-1));
    elements.knotenNextButton.addEventListener("click", () => scrollKnotenBy(1));
    elements.knotenScroller.addEventListener("scroll", () => {
      clearTimeout(knotenScrollTimer);
      knotenScrollTimer = setTimeout(updateKnotenProgress, 80);
    });
    elements.fischDetailBackButton.addEventListener("click", () => (history.state && history.state.fisch ? history.back() : showFischartenGrid()));
    elements.fischTippsButton.addEventListener("click", () => {
      showSpeciesTips(elements.fischTippsButton.dataset.speciesId);
    });
    elements.fischFangwissenToggle.addEventListener("click", () => {
      toggleFischAkkordeon(elements.fischFangwissenToggle, elements.fischFangwissenBody);
    });
    elements.fischVerzehrToggle.addEventListener("click", () => {
      toggleFischAkkordeon(elements.fischVerzehrToggle, elements.fischVerzehrBody);
    });
    elements.fischTippsToggle.addEventListener("click", () => {
      toggleFischAkkordeon(elements.fischTippsToggle, elements.fischTippsBody);
    });
    elements.fischInteressantToggle.addEventListener("click", () => {
      toggleFischAkkordeon(elements.fischInteressantToggle, elements.fischInteressantBody);
    });

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.deferredInstallPrompt = event;
      elements.installButton.hidden = false;
    });
    elements.installButton.addEventListener("click", async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      elements.installButton.hidden = true;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (state.registration) state.registration.update().catch(() => {});
      // Fehlende Bilder (Knoten, Fische) nachladen, solange der Server erreichbar ist.
      if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage("BILDER_PRUEFEN");
      if (state.activeTab === "knoten" && !state.wakeLock) requestWakeLock();
    });
  }

  // ---------- Verlauf: Zurueck-Geste/-Taste fuehrt zur vorherigen Ansicht ----------

  let ausVerlauf = false;
  function merke(zustand) {
    if (ausVerlauf) return;
    if (history.state && JSON.stringify(history.state) === JSON.stringify(zustand)) return;
    history.pushState(zustand, "");
  }

  function zeigeZustand(z) {
    ausVerlauf = true;
    try {
      const suche = document.querySelector("#search-dialog");
      if (!z.suche && suche.open) suche.close();
      if (z.tab && z.tab !== state.activeTab) showTab(z.tab);
      if (z.tab === "fische") {
        if (z.fisch) showFischDetail(z.fisch);
        else if (!elements.viewFischDetail.hidden) showFischartenGrid();
      }
      if (z.tab === "angelwissen") showView(z.view === "tip" && state.pool.length ? "tip" : "home");
      if (z.suche && !suche.open) suche.showModal();
    } finally {
      ausVerlauf = false;
    }
  }

  // ---------- Suche ----------

  const norm = (t) => String(t || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  function suchTreffer(frage) {
    const w = norm(frage).split(/\s+/).filter(Boolean);
    if (!w.length) return null;
    const passt = (felder) => { const t = norm(felder.join(" ")); return w.every((x) => t.includes(x)); };
    const fische = FISCHWISSEN.filter((f) => passt([f.id, f.familie, f.erkennungsmerkmale, f.zusammenfassung]))
      .sort((a, b) => Number(!passt([b.id])) - Number(!passt([a.id])));
    const knoten = KNOTEN.filter((k) => passt([k.name, k.vorteil, k.nachteil]));
    const tipps = ANGELWISSEN_ENTRIES.filter((e) => passt([e.info, e.fischArt, (e.fischGruppe || []).join(" "), (e.kategorie || []).join(" ")]));
    return { fische, knoten, tipps };
  }

  function trefferKnopf(titel, text, aktion) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "search-hit";
    b.textContent = titel;
    if (text) { const s2 = document.createElement("small"); s2.textContent = text; b.appendChild(s2); }
    b.addEventListener("click", aktion);
    return b;
  }

  // Schliesst die Suche und ersetzt ihren Verlaufseintrag durch das Ziel:
  // Zurueck fuehrt dann dorthin, wo man vor der Suche war.
  function oeffneAusSuche(zustand, anzeigen) {
    const d = document.querySelector("#search-dialog");
    ausVerlauf = true;
    if (d.open) d.close();
    ausVerlauf = false;
    anzeigen();
    if (history.state && history.state.suche) history.replaceState(zustand, "");
    else merke(zustand);
  }

  function renderSuche() {
    const box = document.querySelector("#search-results");
    const frage = document.querySelector("#search-input").value;
    box.innerHTML = "";
    const t = suchTreffer(frage);
    if (!t) return;
    const gruppe = (name) => { const p2 = document.createElement("p"); p2.className = "search-group"; p2.textContent = name; box.appendChild(p2); };
    if (t.fische.length) {
      gruppe(`Fische (${t.fische.length})`);
      t.fische.forEach((f) => box.appendChild(trefferKnopf(f.id, f.familie || "", () =>
        oeffneAusSuche({ tab: "fische", fisch: f.id }, () => { showTab("fische"); showFischDetail(f.id); }))));
    }
    if (t.knoten.length) {
      gruppe(`Knoten (${t.knoten.length})`);
      t.knoten.forEach((k) => box.appendChild(trefferKnopf(k.name, k.vorteil, () =>
        oeffneAusSuche({ tab: "knoten" }, () => {
          showTab("knoten");
          const karte = elements.knotenScroller.children[KNOTEN.indexOf(k)];
          if (karte) karte.scrollIntoView({ inline: "start", block: "nearest" });
          updateKnotenProgress();
        }))));
    }
    if (t.tipps.length) {
      gruppe(`Tipps (${t.tipps.length})`);
      t.tipps.slice(0, 30).forEach((e, i) => box.appendChild(trefferKnopf(contextLabel(e), tipTeaser(e.info), () =>
        oeffneAusSuche({ tab: "angelwissen", view: "tip" }, () => {
          state.pool = t.tipps; state.position = i;
          elements.sessionLabel.textContent = `Suche: „${frage.trim()}“`;
          showTab("angelwissen"); showView("tip"); renderTip();
        }))));
      if (t.tipps.length > 30) { const m = document.createElement("p"); m.className = "search-empty"; m.textContent = `… und ${t.tipps.length - 30} weitere. Suche genauer eingrenzen.`; box.appendChild(m); }
    }
    if (!t.fische.length && !t.knoten.length && !t.tipps.length) {
      const m = document.createElement("p"); m.className = "search-empty"; m.textContent = "Nichts gefunden."; box.appendChild(m);
    }
  }

  function setupSuche() {
    const d = document.querySelector("#search-dialog");
    const input = document.querySelector("#search-input");
    document.querySelector("#search-button").addEventListener("click", () => {
      d.showModal(); input.select(); merke({ ...(history.state || {}), suche: true });
    });
    document.querySelector("#search-close-button").addEventListener("click", () => d.close());
    d.addEventListener("close", () => { if (!ausVerlauf && history.state && history.state.suche) history.back(); });
    input.addEventListener("input", renderSuche);
    window.addEventListener("popstate", (event) => zeigeZustand(event.state || { tab: "fische" }));
    history.replaceState({ tab: state.activeTab }, "");
  }

  function init() {
    restoreFilters();
    restoreBundesland();
    toggleKategorieVisibility(state.selectedFilters.some((filter) => filter.type === "kategorie"));
    renderFilterPanel();
    renderFischartenGrid();
    renderSchonzeitOverview();
    wireEvents();
    showView("home");
    showTab("fische");
    setupSuche();
    setupServiceWorker();
  }

  init();
})();
