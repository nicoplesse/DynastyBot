# Eigener Realism-Server: Ideen & Vorlagen

Ideen und Vorlagen für einen eigenen Path-of-Titans-Realism-Server.

## Grundidee

- **Werte statt Text.** Die Werte jeder Kreatur (Schaden, Tempo, Schwimmen …) werden so angepasst, dass sie sich von selbst richtig anfühlt. Das Profil muss dann wenig erklären.
- **Kurze Profile als Leitfaden.** Die richtige Lebensweise erkennst du daran, dass sie so am besten funktioniert.
- **Ökosysteme statt POI-Listen.** Die Karte (Riparia) ist in Ökosysteme aufgeteilt. Jede Kreatur bekommt ihre Ökosysteme und weiß damit sofort: Dort gehöre ich hin, dort bleibe ich.
- **Jedes Ökosystem hat seine Apex-Jäger und Apex-Pflanzenfresser.**
- **Die Ausnahme sind die Wanderer.** Fünf Arten ziehen durch alle Ökosysteme außer der Wüste: Parasaurolophus (wie das Gnu, ein Läufer), Barsboldia (wie der Kaffernbüffel, ein Kämpfer), Iguanodon, Camptosaurus und Struthiomimus. In der Regenzeit brüten Parasaurolophus in Delta und Savanne, Barsboldia in den Tropen und im Delta, Iguanodon in Wald und Bergen. Die Sauropoden (Apatosaurus, Argentinosaurus) leben in der Savanne, ziehen durch die Wüste und nisten am Vulkan der Tropen. Ihre Jungen bleiben dort, bis sie Subadult sind.
- **Die Wüste ist anders.** Brutal heiß: Nur angepasste, eher kleinere Tiere leben dort, alle anderen können sie nicht betreten, und die Wüstenbewohner bleiben drin. Nur Apatosaurus und Argentinosaurus ziehen ab Subadult durch, bleiben dürfen sie nicht.
- **Drei Jahreszeiten.** Regenzeit, Trockenzeit und Kältezeit, jede mit eigenen Effekten. In der Regenzeit ist jeder Wanderer in seinem eigenen Ökosystem zu Hause und brütet dort. In der Trockenzeit wird das Futter knapp, und die Wanderer ziehen auf Futtersuche über die Karte, nur nicht in die Wüste. In der Kältezeit ziehen sie zurück nach Hause und suchen unterwegs Schutz vor der Kälte.
- **Kurze, blutige Kämpfe.** Vor allem Apex gegen Apex ist schnell entschieden, und es zählt, wo man trifft: Packt der Rex das Eo von hinten, hat das Eo ein Problem, bekommt er die Hörner, der Rex.

## Karte

![Ökosysteme auf Riparia](karte/oekosysteme-land.png)

Zuordnung in [karte/zonen-land.json](karte/zonen-land.json), neu bauen mit `python projects/realism-server/karte/build_map.py`.

![Wasser-Ökosysteme auf Riparia](karte/oekosysteme-wasser.png)

Zuordnung in [karte/zonen-wasser.json](karte/zonen-wasser.json), neu bauen mit `python projects/realism-server/karte/build_water_map.py`.

## Ökosysteme

| Ökosystem | Apex-Jäger | Apex-Pflanzenfresser |
|---|---|---|
| [Wald](oekosysteme/wald.md) | Tyrannosaurus | Eotriceratops |
| [Berge](oekosysteme/berge.md) | Tyrannosaurus | Therizinosaurus |
| [Tropisch](oekosysteme/tropisch.md) | Tyrannotitan | Stegosaurus |
| [Savanne](oekosysteme/savanne.md) | Giganotosaurus | Argentinosaurus |
| [Wüste](oekosysteme/wueste.md) | Daspletosaurus | Albertaceratops |
| [Delta](oekosysteme/delta.md) | Torvosaurus (Vorschlag) | Amargasaurus |

| Wasser-Ökosystem | Gebiete | Wasserfläche |
|---|---|---|
| Ozean | Kelp Vale, Abyssal Depths, Stonebed Shoal | 34 % |
| Küste | Coastal Bluffs, Volcano Islands, Twisted Forest, Palm Islands | 31 % |
| Brackwasser | Coastland Swamp, Mudflats, Stillwater Bog, Big Tree Overlook, Cedrus Forest, Tallbrush Coasts, Cliff Edge Falls | 25 % |
| Süßwasser | alle übrigen Gewässer an Land: Redwoods, Hollow Hills, Wollemi Forest, Wind Tunnels, Crag Bluffs, East Passage, Black Fern Hills | 10 % |

Jedes Gebiet gehört ganz zu einem Wasser-Ökosystem. Die Oasen der Wüste gehören zu keinem. Bewohner und Seiten der Wasser-Ökosysteme folgen.

## Nahrungskette

Wer frisst am liebsten wen, geschätzt aus Größe (CW), Jagdweise und Angebot, mit den Lücken im Wald, in der Savanne und in den Tropen: [nahrungskette.md](nahrungskette.md)

## Server-Stats

Alles, was ein Serverbesitzer einstellen kann (Game.ini, Werte pro Art und Wachstumsstufe, Admin-Befehle), was es nicht gibt (Temperatur, Werte pro Gebiet, Treffer-Ort) und wie daraus Kreaturen und Jahreszeiten werden: [server-stats.md](server-stats.md)

## Kreaturen

| Kreatur | Ökosysteme | Rolle | Lebt wie |
|---|---|---|---|
| [Tyrannosaurus](kreaturen/tyrannosaurus.md) | Wald, Berge | Apex-Jäger | Grizzlybär |
| [Eotriceratops](kreaturen/eotriceratops.md) | Wald | Apex-Pflanzenfresser | Bison |
| [Therizinosaurus](kreaturen/therizinosaurus.md) | Berge | Apex-Pflanzenfresser | Berggorilla |
| [Anodontosaurus](kreaturen/anodontosaurus.md) | Wald, Berge | Pflanzenfresser, Winterschlaf in Höhlen | offen |
| [Pachycephalosaurus](kreaturen/pachycephalosaurus.md) | Berge | Pflanzenfresser | Steinbock |
| [Yunnanosaurus](kreaturen/yunnanosaurus.md) | Berge | Pflanzenfresser in Herden | Takin |
| [Utahraptor](kreaturen/utahraptor.md) | Berge | Jäger | Schneeleopard |
| [Achillobator](kreaturen/achillobator.md) | Wald | Jäger | Puma |
| [Latenivenatrix](kreaturen/latenivenatrix.md) | Wald | kleiner Jäger | Katze mit Hauskatzen-Revier |
| [Yutyrannus](kreaturen/yutyrannus.md) | Wald | Jäger im Rudel | Wolf, Jäger der Kältezeit |
| [Tenontosaurus](kreaturen/tenontosaurus.md) | Wald, Berge | Pflanzenfresser in Herden | Hirsch (Wapiti) |
| [Pachyrhinosaurus](kreaturen/pachyrhinosaurus.md) | Wald | Pflanzenfresser in Herden | Moschusochse |
| [Hatzegopteryx](kreaturen/hatzegopteryx.md) | Wald, Berge | Flieger, Greifvogel | Steinadler |
| [Tyrannotitan](kreaturen/tyrannotitan.md) | Tropisch | Apex-Jäger | Eisbär |
| [Stegosaurus](kreaturen/stegosaurus.md) | Tropisch | Apex-Pflanzenfresser | offen |
| [Suchomimus](kreaturen/suchomimus.md) | Tropisch | Jäger | Jaguar |
| [Lurdusaurus](kreaturen/lurdusaurus.md) | Tropisch | Pflanzenfresser | Wasserschwein (Capybara) |
| [Kentrosaurus](kreaturen/kentrosaurus.md) | Tropisch | Pflanzenfresser in großen Herden | Weißbartpekari |
| [Nasutoceratops](kreaturen/nasutoceratops.md) (Mod: Nasutoceratops) | Tropisch | Pflanzenfresser in kleinen Gruppen | Sumpfhirsch |
| [Quetzalcoatlus](kreaturen/quetzalcoatlus.md) | Tropisch | Flieger am Boden | Marabu (Vorschlag) |
| [Concavenator](kreaturen/concavenator.md) | Tropisch | Jäger am Wasser | Riesenotter |
| [Giganotosaurus](kreaturen/giganotosaurus.md) | Savanne | Apex-Jäger | Löwe |
| [Argentinosaurus](kreaturen/argentinosaurus.md) | Savanne, zieht durch die Wüste, Kinderstube in den Tropen | Apex-Pflanzenfresser, Wanderer | Afrikanischer Elefant (Vorschlag) |
| [Apatosaurus](kreaturen/apatosaurus.md) | Savanne, zieht durch die Wüste, Kinderstube in den Tropen | Pflanzenfresser, Wanderer | offen |
| [Ceratosaurus](kreaturen/ceratosaurus.md) | Savanne | Jäger und Aasfresser | Tüpfelhyäne |
| [Pycnonemosaurus](kreaturen/pycnonemosaurus.md) | Savanne | Jäger, Sprinter | Gepard |
| [Styracosaurus](kreaturen/styracosaurus.md) | Savanne | Pflanzenfresser in Herden | Rappenantilope |
| [Miragaia](kreaturen/miragaia.md) | Savanne | Pflanzenfresser in Familien | Stachelschwein |
| [Amargasaurus](kreaturen/amargasaurus.md) | Delta | Apex-Pflanzenfresser | Wasserbüffel |
| [Lambeosaurus](kreaturen/lambeosaurus.md) | Delta | Pflanzenfresser | offen |
| [Torvosaurus](kreaturen/torvosaurus.md) | Delta (Vorschlag) | Apex-Jäger im Rudel | Wolf, „die Werwölfe“ |
| [Maip](kreaturen/maip.md) | Delta (Vorschlag) | Jäger der Nacht | Vampirfledermaus, „die Vampire“ |
| [Metriacanthosaurus](kreaturen/metriacanthosaurus.md) | Delta | Allesfresser, Aasfresser | Wildschwein (Vorschlag) |
| [Daspletosaurus](kreaturen/daspletosaurus.md) | Wüste | Apex-Jäger | Wüstenlöwe der Namib |
| [Albertaceratops](kreaturen/albertaceratops.md) | Wüste | Apex-Pflanzenfresser | Spießbock (Oryx) |
| [Citipati](kreaturen/citipati.md) | Wüste | Pflanzenfresser | Strauß (Vorschlag) |
| [Psittacosaurus](kreaturen/psittacosaurus.md) | Wüste | Kleintier | Klippschliefer (Vorschlag) |
| [Dryosaurus](kreaturen/dryosaurus.md) | Wüste | Kleintier | Erdmännchen |
| [Megalania](kreaturen/megalania.md) | Wüste | Jäger | Perentie (Riesenwaran) |
| [Deinonychus](kreaturen/deinonychus.md) | Wüste | kleiner Jäger | Karakal (Vorschlag) |
| [Parasaurolophus](kreaturen/parasaurolophus.md) | alle außer Wüste | Wanderer | Gnu |
| [Barsboldia](kreaturen/barsboldia.md) | alle außer Wüste | Wanderer, Kraftpaket | Kaffernbüffel |
| [Iguanodon](kreaturen/iguanodon.md) | alle außer Wüste | Wanderer | offen |
| [Camptosaurus](kreaturen/camptosaurus.md) | alle außer Wüste | Wanderer | offen |
| [Struthiomimus](kreaturen/struthiomimus.md) | alle außer Wüste | Wanderer | offen |

## Wasser-Kreaturen

Erste Zuordnung, die meisten Seiten folgen.

| Kreatur | Wasser-Ökosysteme | Rolle | Lebt wie |
|---|---|---|---|
| Tylosaurus | Küste, Ozean | Apex-Jäger im Meer | Seeleopard |
| Kaiwhekea | Küste, Ozean | Jäger | Seelöwe |
| [Megalodon](kreaturen/megalodon.md) (Mod: Megalodon) | Ozean, in der Kältezeit Brackwasser im Süden | Jäger der Riesen, der größte Hai | Weißer Hai |
| Eurhinosaurus | Küste | Futterquelle der Tropen | offen, Vorschlag: Spinnerdelfin |
| Leedsichthys | Ozean | Filtrierer | Walhai |
| [Himalayasaurus](kreaturen/himalayasaurus.md) (Mod: Himalayasaurus von Arazoa) | Ozean, Küste, ruht an den Stränden der Tropen | Fischfresser, Riese mit Speckpanzer | Seeelefant, gepanzert wie ein Walross |
| [Tropeognathus](kreaturen/tropeognathus.md) | über dem Ozean, landet nur in Coastal Bluffs zum Balzen und Nisten | Flieger, Fischjäger | Albatros |
| [Spinosaurus](kreaturen/spinosaurus.md) | Brackwasser | Jäger im Flachwasser, Fischer | Tiger der Sundarbans, fischt wie ein Reiher |
| Deinosuchus | Brackwasser | Apex-Lauerer | Leistenkrokodil |
| Deinocheirus | Brackwasser | Pflanzenfresser | Flusspferd |
| Sarcosuchus | Süßwasser | Lauerer, wandert an Land von Tümpel zu Tümpel | Sumpfkrokodil |
| Riesensalamander (Mod: Japanese Giant Salamander von Divine Beasts) | Süßwasser | ruhiger Lauerer | Japanischer Riesensalamander |

## Geparkt

Noch nicht entschieden:

- [Allosaurus](kreaturen/allosaurus.md) als Jaguar, wegen der Feindschaft mit dem Stegosaurus
- Bewusst ausgelassen: Dilophosaurus, Livyatan (das Modell gefällt nicht), ein Urwal (keine passende Mod)

## Vorlagen

- [Ökosystem](oekosysteme/_vorlage.md)
- [Kreatur](kreaturen/_vorlage.md)
