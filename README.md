# Köderkompass

Eine kleine Web-App (PWA) für Angler in Deutschland: Fischarten mit Erkennungsmerkmalen und
Fangwissen, Schonzeiten und Mindestmaße aller 16 Bundesländer, Angeltipps, Knoten und eine
Köderfarbwahl nach Licht und Wasser. Die App läuft komplett im Browser und funktioniert nach dem
ersten Aufruf auch offline.

Online nutzen: <https://chillibonus.github.io/koederkompass/>. Die Seite lässt sich als App auf dem Handy
installieren.

## Starten

Die App besteht nur aus statischen Dateien. Ein beliebiger Webserver genügt, zum Beispiel:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen. Der Offline-Modus (Service Worker) braucht
`localhost` oder HTTPS.

## Woher die Daten stammen

### Schonzeiten und Mindestmaße

Abgeschrieben aus den amtlichen Landesverordnungen. Erfasst sind nur Binnengewässer und nur Arten,
die die jeweilige Verordnung nennt. Küstenfischerei, Bodensee und örtliche Gewässerordnungen sind
nicht enthalten; dort können strengere Regeln gelten. Alle Angaben ohne Gewähr. Das Recherchedatum
steht in der App bei jedem Land.

| Land | Verordnung (Stand) | Recherche |
| --- | --- | --- |
| Baden-Württemberg | [Landesfischereiverordnung § 1](https://www.landesrecht-bw.de/perma?j=FischV_BW_!_1) (gültig ab 04.02.2022) | 04.12.2026 |
| Bayern | [AVBayFiG, Anlage zu § 11](https://www.gesetze-bayern.de/Content/Document/BayAVFiG-ANL_1) (Text ab 01.06.2025) | 04.12.2026 |
| Berlin | [Landesfischereiordnung, Anlage 1](https://gesetze.berlin.de/perma?d=jlr-NNLBE00004895NN00000000122) (gültig ab 21.11.2025) | 04.12.2026 |
| Brandenburg | [Fischereiordnung (BbgFischO) mit Anlage](https://bravors.brandenburg.de/verordnungen/bbgfischo) (geändert 24.08.2026) | 04.12.2026 |
| Bremen | [Bremische Binnenfischereiverordnung §§ 2–4](https://www.transparenz.bremen.de/metainformationen/bremische-binnenfischereiverordnung-vom-30-september-2011-66577) (in Kraft seit 03.11.2011) | 04.12.2026 |
| Hamburg | HmbFAnGDVO [§ 6](https://www.landesrecht-hamburg.de/bsha/document/jlr-NNLHH00006A25NN00000000008), [Anlage 1](https://www.landesrecht-hamburg.de/bsha/document/jlr-NNLHH00006A25NN00000000020), [Anlage 2](https://www.landesrecht-hamburg.de/bsha/document/jlr-NNLHH00006A25NN00000000021) (gültig ab 08.06.2019) | 04.12.2026 |
| Hessen | Hessische Fischereiverordnung [§ 1](https://www.rv.hessenrecht.hessen.de/perma?j=FischSchutzV_HE_!_1), [§ 2](https://www.rv.hessenrecht.hessen.de/perma?j=FischSchutzV_HE_!_2) (gültig ab 29.04.2023) | 04.12.2026 |
| Mecklenburg-Vorpommern | Binnenfischereiverordnung [§ 3](https://www.landesrecht-mv.de/bsmv/document/jlr-NNLMV000073E5NN00000000007), [§ 4](https://www.landesrecht-mv.de/bsmv/document/jlr-NNLMV000073E5NN00000000010), [§ 5](https://www.landesrecht-mv.de/bsmv/document/jlr-NNLMV000073E5NN00000000012) | 04.12.2026 |
| Niedersachsen | Binnenfischereiordnung [§ 2](https://voris.wolterskluwer-online.de/browse/document/8be21ce0-c8d3-32de-8d94-59fc21d75802), [§ 3](https://voris.wolterskluwer-online.de/browse/document/db693e01-4da5-38ff-9458-2cba54901305), [§ 4](https://voris.wolterskluwer-online.de/browse/document/39883974-d4e3-3345-a1b0-a5ed6251d87b) | 04.12.2026 |
| Nordrhein-Westfalen | [Landesfischereiverordnung §§ 1–3](https://recht.nrw.de/lrgv/rechtsverordnung/03072026-landesfischereiverordnung-lfischvo/) (Fassung ab 03.07.2026) | 16.08.2026 |
| Rheinland-Pfalz | Landesfischereiordnung §§ 17–20 (Stand 01.07.2021), [Landesrecht Rheinland-Pfalz](https://www.landesrecht.rlp.de) | 16.08.2026 |
| Saarland | Landesfischereiordnung §§ 2, 4, 5 (Stand 08.12.2021), [Saarländisches Fischereirecht](https://www.saarland.de/SharedDocs/Downloads/DE/mukmav/jagdundfischerei/dl_broschuere-saarlaend-fischereirecht_muv.pdf?__blob=publicationFile&v=5) | 16.08.2026 |
| Sachsen | [Sächsische Fischereiverordnung, Anlage zu § 2](https://www.revosax.sachsen.de/vorschrift/19620) (gültig ab 21.11.2026) | 04.12.2026 |
| Sachsen-Anhalt | Fischereiordnung [§ 2](https://www.landesrecht.sachsen-anhalt.de/bsst/document/jlr-NNLST0000461ENN00000000011), [§ 3](https://www.landesrecht.sachsen-anhalt.de/bsst/document/jlr-NNLST0000461ENN00000000015), [§ 4](https://www.landesrecht.sachsen-anhalt.de/bsst/document/jlr-NNLST0000461ENN00000000019) (gültig ab 16.03.2013) | 04.12.2026 |
| Schleswig-Holstein | [Binnenfischereiverordnung, Anlage 1](https://www.gesetze-rechtsprechung.sh.juris.de/bssh/document/jlr-NNLSH00002F5FNN00000000027) (gültig ab 09.07.2021) | 04.12.2026 |
| Thüringen | [Ausführungsverordnung zum Fischereigesetz § 1](https://landesrecht.thueringen.de/bsth/document/jlr-NNLTH000038EBNN00000000004) (gültig ab 25.09.2020) | 04.12.2026 |

Die Laichzeiten sind keine Rechtsangaben, sondern übliche Werte aus frei verfügbaren
Fischbeschreibungen; je nach Gewässer und Wetter verschieben sie sich um Wochen.

### Fischwissen und Angeltipps

Selbst zusammengetragen aus frei verfügbaren Quellen im Internet (Fischbeschreibungen von
Verbänden und Behörden, Nachschlagewerke, Angelratgeber) und eigener Praxis. Jeder Tipp zeigt in
der App, wie gut er belegt ist, zum Beispiel „Praxiserfahrung, nicht belegt“ oder „Gilt nicht
immer – hängt von der Situation ab“.

### Bilder

Bis auf die Schwarzmundgrundel sind alle Fischbilder gemeinfrei. Die Dateien sind für die App
beschnitten, teils gespiegelt und auf einen einheitlichen Hintergrund gesetzt.

Kupfertafeln von Marcus Elieser Bloch aus seiner Naturgeschichte der Fische (1782–1795), Vorlage
jeweils über Wikimedia Commons (Scans der Biodiversity Heritage Library):

| Fischart | Tafel | Vorlage |
| --- | --- | --- |
| Aal | LXXIII | [Plate 73](https://commons.wikimedia.org/wiki/File:Ichthyologie;_ou,_Histoire_naturelle_des_poissons_(Plate_73)_(7064431283).jpg) |
| Äsche | XXIV | [Pl. XXIV](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XXIV)_BHL47760581.jpg) |
| Bachforelle | XXII | [Pl. XXII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XXII)_BHL47760570.jpg) |
| Barbe | XVIII | [Pl. XVIII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XVIII)_BHL47760532.jpg) |
| Brassen | XIII | [Pl. XIII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XIII)_BHL47760495.jpg) |
| Döbel | V | [Pl. V](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._V)_BHL47760398.jpg) |
| Elritze | VIII (Fig. 5) | [Pl. VIII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._VIII)_BHL47760412.jpg) |
| Flussbarsch | LII | [Pl. LII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._LII)_BHL47760779.jpg) |
| Hecht | XXXII | [Pl. XXXII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XXXII)_BHL47760652.jpg) |
| Huchen | C | [Plate 100](https://commons.wikimedia.org/wiki/File:Ichthyologie;_ou,_Histoire_naturelle_des_poissons_(Plate_100)_(6918369072).jpg) |
| Karausche | XI | [Pl. XI](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XI)_BHL47760486.jpg) |
| Karpfen | XVI | [Pl. XVI](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XVI)_BHL47760514.jpg) |
| Koppe | XXXIX (Fig. 1) | [Pl. XXXIX](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XXXIX)_BHL47760702.jpg) |
| Nase | III | [Pl. III](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._III)_BHL47760389.jpg) |
| Quappe | LXX | [Pl. LXX](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._LXX)_BHL47760911.jpg) |
| Rapfen | VII | [Pl. VII](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._VII)_BHL47760407.jpg) |
| Rotauge | II | [Pl. II](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._II)_BHL47760426.jpg) |
| Rotfeder | I | [Pl. I](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._I)_BHL47760431.jpg) |
| Schleie | XIV | [Pl. XIV](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XIV)_BHL47760503.jpg) |
| Stör | LXXXVIII | [Plate 88](https://commons.wikimedia.org/wiki/File:Ichthyologie;_ou,_Histoire_naturelle_des_poissons_(Plate_88)_(7064440191).jpg) |
| Wels | XXXIV | [Pl. XXXIV](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._XXXIV)_BHL47760667.jpg) |
| Zander | LI | [Pl. LI](https://commons.wikimedia.org/wiki/File:Ichtyologie,_ou,_Histoire_naturelle,_g%C3%A9n%C3%A9rale_et_particuli%C3%A8re_des_poissons_(Pl._LI)_BHL47760773.jpg) |

Zeichnungen von Duane Raver, U.S. Fish and Wildlife Service (Werke einer US-Bundesbehörde,
gemeinfrei):

| Fischart | Vorlage |
| --- | --- |
| Bachsaibling | [Brook trout.jpg](https://commons.wikimedia.org/wiki/File:Brook_trout.jpg) |
| Regenbogenforelle | [Oncorhynchus mykiss mid res 150dpi.jpg](https://commons.wikimedia.org/wiki/File:Oncorhynchus_mykiss_mid_res_150dpi.jpg) |
| Schwarzer Zwergwels | [Ameiurus melas by Duane Raver.png](https://commons.wikimedia.org/wiki/File:Ameiurus_melas_by_Duane_Raver.png) |

Schwarzmundgrundel: Zeichnung, deren Urheber und Lizenz sich nicht ermitteln ließen. Wer die
Rechte daran hält, meldet sich bitte über ein Issue; das Bild wird dann korrekt benannt oder
ersetzt.

Knotengrafiken, Ködergrafiken der Farbwahl und App-Icons sind für dieses Projekt selbst
gezeichnet.

## Kontakt

Fragen, Fehler oder Ideen bitte als [Issue auf GitHub](https://github.com/ChilliBonus/koederkompass/issues).

## Haftung

Alle Angaben ohne Gewähr. Vor dem Angeln gelten die aktuelle Verordnung des Bundeslandes und die
Regeln des jeweiligen Gewässers.

## Lizenz

Code und Texte (Tipps, Fischwissen, zusammengestellte Schonzeit-Tabellen) stehen unter der
[MIT-Lizenz](LICENSE): Jeder darf sie nutzen, ändern und weitergeben, auch kommerziell, solange der
Lizenzhinweis erhalten bleibt. Die Fischbilder sind davon ausgenommen und behalten ihren oben
genannten Status. Die zitierten Verordnungen sind amtliche Werke.
