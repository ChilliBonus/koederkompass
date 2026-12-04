"use strict";

const KNOTEN = [
  {
    id: "clinch",
    name: "Clinchknoten",
    bild: "assets/Knots/clinch-3d.svg",
    tragkraft: "≈ 80 %",
    vorteil: "Schnell gebunden und ein guter Einstiegsknoten für Haken, Wirbel oder Karabiner an monofiler Schnur.",
    nachteil: "Weniger sicher als die verbesserte Variante und kann sich unter Belastung eher lösen."
  },
  {
    id: "verbesserter-clinch",
    name: "Verbesserter Clinch-Knoten",
    bild: "assets/Knots/verbesserter-clinch-3d.svg",
    tragkraft: "≈ 85–90 %",
    vorteil: "Bewährter, zuverlässiger Klassiker zum Verbinden von Haken, Wirbel oder Karabiner mit der Schnur.",
    nachteil: "Bei geflochtener Schnur oder dickem Fluorocarbon weniger zuverlässig als bei Monofil."
  },
  {
    id: "albright",
    name: "Albright-Knoten",
    bild: "assets/Knots/albright-3d.svg",
    tragkraft: "≈ 70–90 % (stark technikabhängig)",
    vorteil: "Verbindet zwei unterschiedlich dicke Schnüre, etwa Geflochtene mit einem Fluorocarbon-Vorfach.",
    nachteil: "Fummelig zu binden, die Festigkeit schwankt stark mit der Bindetechnik."
  },
  {
    id: "turle",
    name: "Verbesserter Turle-Knoten",
    bild: "assets/Knots/turle-3d.svg",
    tragkraft: "≈ 80–85 %",
    vorteil: "Rutschfest durch die doppelte Schlaufe, gut geeignet für weiches Vorfach und kleine Fliegenhaken.",
    nachteil: "Nur für Hakenösen sinnvoll, nicht für Wirbel oder Karabiner."
  },
  {
    id: "schlaufe",
    name: "Schlaufen-Knoten",
    bild: "assets/Knots/schlaufe-3d.svg",
    tragkraft: "≈ 83–95 %",
    vorteil: "Erzeugt eine frei bewegliche Schlaufe für natürlichere Köderaktion, besonders bei Wobblern und Blinkern.",
    nachteil: "Etwas mehr Bindeaufwand als ein einfacher Klemmknoten."
  },
  {
    id: "blut",
    name: "Blutknoten",
    bild: "assets/Knots/blut-3d.svg",
    tragkraft: "≈ 70–75 %",
    vorteil: "Schlanker Verbindungsknoten für zwei monofile Enden ähnlicher Stärke, läuft glatt durch die Ringe.",
    nachteil: "Bei stark unterschiedlichen Durchmessern unzuverlässig, schwächer als der Albright-Knoten."
  },
  {
    id: "plaettchenhaken",
    name: "Plättchenhaken-Knoten",
    bild: "assets/Knots/plaettchenhaken-3d.svg",
    tragkraft: "> 90 %",
    vorteil: "Sehr hohe Festigkeit und optimale Hakenausrichtung direkt am Schenkel für Naturköder.",
    nachteil: "Nur für Plättchen- bzw. Öhrhaken ohne Wirbel sinnvoll, braucht etwas Übung."
  },
  {
    id: "stopper",
    name: "Stopperknoten",
    bild: "assets/Knots/stopper-3d.svg",
    tragkraft: "keine Zug-Tragkraft (Reibungssitz)",
    vorteil: "In Sekunden gebunden und stufenlos auf der Schnur verschiebbar, ideal zur Tiefeneinstellung bei Laufposen.",
    nachteil: "Rutscht bei zu wenigen Wicklungen oder glatter Geflechtschnur; zu viele Wicklungen machen ihn zu dick für den Ring."
  },
  {
    id: "springerschlaufe",
    name: "Springerschlaufe",
    bild: "assets/Knots/springerschlaufe-3d.svg",
    tragkraft: "≈ 85–90 %",
    vorteil: "Schnell gebundene Seitenarm-Schlaufe, hält den Haken im rechten Winkel zur Hauptschnur.",
    nachteil: "Die Ausrichtung muss beim Festziehen kontrolliert werden, sonst verdreht sie sich und verliert Festigkeit."
  },
  {
    id: "spule",
    name: "Spulen-Knoten",
    bild: "assets/Knots/spule-3d.svg",
    tragkraft: "gering (nur Sicherung)",
    vorteil: "Super einfach und schnell gebunden, sitzt schmal und stört den gleichmäßigen Schnuraufwurf nicht.",
    nachteil: "Geringe Reserven — dient nur der Sicherung an der Spule, nicht als belastbare Verbindung im Drill."
  },
  {
    id: "grinner",
    name: "Grinner-Knoten",
    bild: "assets/Knots/grinner-3d.svg",
    tragkraft: "bis ≈ 90 %",
    vorteil: "Vielseitiger Allrounder zum Anbinden von Haken, Wirbeln oder Karabinern an Mono, Fluorocarbon und Geflochtene.",
    nachteil: "Für Verbindungen zweier Schnüre unterschiedlicher Stärke ist der Doppelte Grinner die bessere Wahl."
  },
  {
    id: "doppelter-grinner",
    name: "Doppelter Grinner-Knoten",
    bild: "assets/Knots/doppelter-grinner-3d.svg",
    tragkraft: "≈ 75–80 % (Mono) / ≈ 90 % (geflochten)",
    vorteil: "Verbindet zwei Schnüre unterschiedlicher Stärke sicher und läuft ohne viel Reibungsverlust durch die Ringe.",
    nachteil: "Etwas sperriger als eine No-Knot-Verbindung, braucht sauberes Anfeuchten beim Zuziehen."
  },
  {
    id: "dropshot",
    name: "Verbesserter Dropshot-Knoten",
    bild: "assets/Knots/dropshot-3d.svg",
    tragkraft: "≈ 90 %",
    vorteil: "Bindet den Haken direkt in die Hauptschnur, der Haken steht dabei waagerecht ab; das lange Ende darunter trägt das Dropshot-Blei.",
    nachteil: "Nur für die Dropshot-Montage gedacht; die Schnur muss von oben durch das Hakenöhr zurückgeführt werden, sonst steht der Haken falsch."
  },
  {
    id: "dropshot-palomar",
    name: "Dropshot-Knoten (Palomar)",
    bild: "assets/Knots/dropshot-palomar-3d.svg",
    tragkraft: "≈ 90–95 %",
    vorteil: "Auf dem Palomar aufgebaut und dadurch sehr tragfähig, auch mit geflochtener Schnur und Fluorocarbon; der Haken steht nach dem Zurückführen des Endes sauber waagerecht ab.",
    nachteil: "Der Haken muss durch die doppelte Schlaufe geführt werden; bei langem Bleiende etwas fummelig zu binden."
  },
  {
    id: "dropshot-loop",
    name: "Dropshot mit Springerschlaufe",
    bild: "assets/Knots/dropshot-loop-3d.svg",
    tragkraft: "≈ 70–80 %",
    vorteil: "Der Haken sitzt an einer abstehenden Schlaufe, bewegt sich freier und lässt sich schnell wechseln, ohne die Montage neu zu binden.",
    nachteil: "Schwächer als die direkt gebundenen Varianten; die Schlaufe kann sich verdrehen und der Haken steht weniger exakt waagerecht."
  }
];
