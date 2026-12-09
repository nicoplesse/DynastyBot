# Eigener Realism-Server: Ideen & Vorlagen

Ideen und Vorlagen für einen eigenen Path-of-Titans-Realism-Server.

## Grundidee

- **Werte statt Text.** Die Werte jeder Kreatur (Schaden, Tempo, Schwimmen …) werden so angepasst, dass sie sich von selbst richtig anfühlt. Das Profil muss dann wenig erklären.
- **Dynasty nur als grobe Referenz.** Wir übernehmen nichts einfach aus den Dynasty-Profilen und -Karten. Entscheidend sind die Vorbilder und Profile auf unserem Server.
- **Kurze Profile als Leitfaden.** Die richtige Lebensweise erkennst du daran, dass sie so am besten funktioniert.
- **Feste Begriffe.** Größenklassen, Wachstum, Ernährung, Apex, Gebietsarten, Primary und Secondary, Hunting- und Prey-Tags, Schedules und Seasons stehen in den [Profil-Richtlinien](profil-richtlinien.md).
- **Ökosysteme statt POI-Listen.** Die Karte (Riparia) ist in Ökosysteme aufgeteilt. Jede Kreatur bekommt ihre Ökosysteme und weiß damit sofort: Dort gehöre ich hin, dort bleibe ich.
- **Jedes Ökosystem hat seine Apex-Jäger und Apex-Pflanzenfresser.**
- **Jedes Ökosystem hat seinen Flieger, und jeder Flieger hat eine Nische, die zu seinen Fähigkeiten passt.** Der Hatzegopteryx beherrscht den Himmel über Wald, Bergen, Savanne und Wüste und duldet dort keinen anderen Flieger. Die anderen leben, wo er nicht ist: der Quetzalcoatlus in den Tropen, Thalassodromeus und Rhamphorhynchus im Delta, der Tropeognathus über dem Ozean. Siehe [Flieger](#flieger).
- **Die Ausnahme sind die Wanderer.** Fünf Arten ziehen durch alle Ökosysteme außer der Wüste: Parasaurolophus (wie das Gnu, ein Läufer), Barsboldia (wie der Kaffernbüffel, ein Kämpfer), Iguanodon (wie das Karibu), Camptosaurus (wie die Thomson-Gazelle) und Struthiomimus (wie der Emu). In der Regenzeit brüten Parasaurolophus in Delta und Savanne, Barsboldia in den Tropen und im Delta, Iguanodon in Wald und Bergen, Camptosaurus in der Savanne und Struthiomimus im Delta. Die Sauropoden (Apatosaurus, Argentinosaurus) leben in der Savanne, ziehen durch die Wüste und nisten am Vulkan der Tropen. Ihre Jungen bleiben dort, bis sie Subadult sind.
- **Die Wüste ist anders.** Brutal heiß: Nur angepasste, eher kleinere Tiere leben dort, alle anderen können sie nicht betreten, und die Wüstenbewohner bleiben drin. Nur Apatosaurus und Argentinosaurus ziehen ab Subadult durch, bleiben dürfen sie nicht. Am Himmel ist der Hatzegopteryx die Ausnahme: Er jagt auch über der Wüste.
- **Eine Art, mehrere Varianten.** Lebt eine Art in mehreren Ökosystemen ganz verschieden, bekommt sie dort eigene Varianten mit eigenem Vorbild und eigenem Revier. Werte pro Gebiet gibt es nicht, darum unterscheiden sich die Varianten über die Unterarten. Erstes Beispiel ist der [Megalania](kreaturen/megalania.md): Wüstendrache in der Wüste, Komodo-Drache in Delta und Savanne, Baumdrache in den Tropen.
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
| [Delta](oekosysteme/delta.md) | Torvosaurus | Amargasaurus |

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
| [Anodontosaurus](kreaturen/anodontosaurus.md) | Wald, Berge | Pflanzenfresser, Winterschlaf in Höhlen | Dachs, gepanzert wie ein Gürteltier |
| [Pachycephalosaurus](kreaturen/pachycephalosaurus.md) | Berge | Pflanzenfresser | Steinbock |
| [Yunnanosaurus](kreaturen/yunnanosaurus.md) | Berge | Pflanzenfresser in Herden | Takin |
| [Utahraptor](kreaturen/utahraptor.md) | Berge | Jäger | Schneeleopard |
| [Achillobator](kreaturen/achillobator.md) | Wald | Jäger | Puma |
| [Alioramus](kreaturen/alioramus.md) | Wald | kleiner Jäger, allein, als Paar oder im Rudel | Kojote |
| [Yutyrannus](kreaturen/yutyrannus.md) | Wald | Jäger im Rudel | Wolf, Jäger der Kältezeit |
| [Tenontosaurus](kreaturen/tenontosaurus.md) | Wald, Berge | Pflanzenfresser in Herden | Hirsch (Wapiti) |
| [Pachyrhinosaurus](kreaturen/pachyrhinosaurus.md) | Wald | Pflanzenfresser in Herden | Moschusochse |
| [Hatzegopteryx](kreaturen/hatzegopteryx.md) | Wald, Berge, Savanne, Wüste | Flieger, Greifvogel, duldet keinen anderen Flieger | Steinadler |
| [Microraptor](kreaturen/microraptor.md) | Wald, in den Baumkronen | Gleiter, Kleintier und Aasfresser, Späher der Großen | Gleithörnchen |
| [Tyrannotitan](kreaturen/tyrannotitan.md) | Tropisch | Apex-Jäger | Eisbär |
| [Stegosaurus](kreaturen/stegosaurus.md) | Tropisch | Apex-Pflanzenfresser | Panzernashorn |
| [Suchomimus](kreaturen/suchomimus.md) | Tropisch | Jäger | Jaguar |
| [Lurdusaurus](kreaturen/lurdusaurus.md) | Tropisch | Pflanzenfresser | Wasserschwein (Capybara) |
| [Kentrosaurus](kreaturen/kentrosaurus.md) | Tropisch | Pflanzenfresser in großen Herden | Weißbartpekari |
| [Nasutoceratops](kreaturen/nasutoceratops.md) (Mod: Nasutoceratops) | Tropisch | Pflanzenfresser in kleinen Gruppen | Sumpfhirsch |
| [Quetzalcoatlus](kreaturen/quetzalcoatlus.md) | Tropisch | Flieger am Boden | Marabu |
| [Concavenator](kreaturen/concavenator.md) | Tropisch | Jäger am Wasser | Riesenotter |
| [Giganotosaurus](kreaturen/giganotosaurus.md) | Savanne | Apex-Jäger im Rudel | Löwe |
| [Argentinosaurus](kreaturen/argentinosaurus.md) | Savanne, zieht durch die Wüste, Kinderstube in den Tropen | Apex-Pflanzenfresser, Wanderer | Afrikanischer Elefant |
| [Apatosaurus](kreaturen/apatosaurus.md) | Savanne, zieht durch die Wüste, Kinderstube in den Tropen | Pflanzenfresser, Wanderer | Asiatischer Elefant |
| [Ceratosaurus](kreaturen/ceratosaurus.md) | Savanne | Jäger und Aasfresser | Tüpfelhyäne |
| [Pycnonemosaurus](kreaturen/pycnonemosaurus.md) | Savanne | Jäger, Sprinter | Gepard |
| [Styracosaurus](kreaturen/styracosaurus.md) | Savanne | Pflanzenfresser in Herden | Rappenantilope |
| [Miragaia](kreaturen/miragaia.md) | Savanne | Pflanzenfresser in Familien | Stachelschwein |
| [Allosaurus](kreaturen/allosaurus.md) | Savanne, lauert im Cedrus Forest | Jäger, Lauerer | Leopard |
| [Amargasaurus](kreaturen/amargasaurus.md) | Delta | Apex-Pflanzenfresser | Wasserbüffel |
| [Lambeosaurus](kreaturen/lambeosaurus.md) | Delta | Pflanzenfresser | Litschi-Moorantilope |
| [Torvosaurus](kreaturen/torvosaurus.md) | Delta | Apex-Jäger im Rudel | Wolf, „die Werwölfe“ |
| [Maip](kreaturen/maip.md) | Delta | Jäger der Nacht | Vampirfledermaus, „die Vampire“ |
| [Metriacanthosaurus](kreaturen/metriacanthosaurus.md) | Delta | Aasfresser und Jäger mit Giftbiss | Beutelteufel, „die Teufel“ |
| [Thalassodromeus](kreaturen/thalassodromeus.md) | Delta | Flieger, Fischer und Aasfresser im Schwarm | Kolkrabe, fischt wie eine Möwe |
| [Rhamphorhynchus](kreaturen/rhamphorhynchus.md) | Delta, auf den Amargasaurus | Flieger, Putzer und Fischer | Madenhacker |
| [Daspletosaurus](kreaturen/daspletosaurus.md) | Wüste | Apex-Jäger | Wüstenlöwe der Namib |
| [Albertaceratops](kreaturen/albertaceratops.md) | Wüste | Apex-Pflanzenfresser | Spießbock (Oryx) |
| [Citipati](kreaturen/citipati.md) | Wüste | Pflanzenfresser | Strauß |
| [Psittacosaurus](kreaturen/psittacosaurus.md) | Wüste | Kleintier | Klippschliefer |
| [Dryosaurus](kreaturen/dryosaurus.md) | Wüste | Kleintier | Erdmännchen |
| [Megalania](kreaturen/megalania.md) | Wüste, Delta, Savanne, Tropen, je nach Variante | Lauerer und Aasfresser mit Giftbiss, in drei Varianten | Perentie (Wüste), Komodowaran (Delta, Savanne), Papuawaran (Tropen) |
| [Deinonychus](kreaturen/deinonychus.md) | Wüste | kleiner Jäger, allein, zu zweit oder als Familie | Schabrackenschakal |
| [Parasaurolophus](kreaturen/parasaurolophus.md) | alle außer Wüste | Wanderer | Gnu |
| [Barsboldia](kreaturen/barsboldia.md) | alle außer Wüste | Wanderer, Kraftpaket | Kaffernbüffel |
| [Iguanodon](kreaturen/iguanodon.md) | alle außer Wüste | Wanderer | Karibu |
| [Camptosaurus](kreaturen/camptosaurus.md) | alle außer Wüste | Wanderer | Thomson-Gazelle |
| [Struthiomimus](kreaturen/struthiomimus.md) | alle außer Wüste | Wanderer | Emu |

## Wasser-Kreaturen

Jede Wasser-Kreatur hat eine eigene Seite.

| Kreatur | Wasser-Ökosysteme | Rolle | Lebt wie |
|---|---|---|---|
| [Tylosaurus](kreaturen/tylosaurus.md) | Küste, Ozean | Apex-Jäger im Meer | Seeleopard |
| [Kaiwhekea](kreaturen/kaiwhekea.md) | Küste, Ozean | Fischjäger in der Gruppe | Seelöwe |
| [Megalodon](kreaturen/megalodon.md) (Mod: Megalodon) | Ozean, in der Kältezeit Brackwasser im Süden | Jäger der Riesen, der größte Hai | Weißer Hai |
| [Eurhinosaurus](kreaturen/eurhinosaurus.md) | Küste, Ozean | Futterquelle der Tropen | Spinnerdelfin |
| [Leedsichthys](kreaturen/leedsichthys.md) | Ozean | Filtrierer | Walhai |
| [Himalayasaurus](kreaturen/himalayasaurus.md) (Mod: Himalayasaurus von Arazoa) | Ozean, Küste, ruht an den Stränden der Tropen | Fischfresser, Riese mit Speckpanzer | Seeelefant, gepanzert wie ein Walross |
| [Tropeognathus](kreaturen/tropeognathus.md) | über dem Ozean, landet nur in Coastal Bluffs zum Balzen und Nisten | Flieger, Fischjäger | Albatros |
| [Spinosaurus](kreaturen/spinosaurus.md) | Brackwasser | Jäger im Flachwasser, Fischer | Tiger der Sundarbans, fischt wie ein Reiher |
| [Austroraptor](kreaturen/austroraptor.md) | Brackwasser: Coastland Swamp und Mudflats im Delta, bis in die Stonebed Shallows | Jäger am Wasser, Fischer im Watt | Fischkatze |
| [Deinosuchus](kreaturen/deinosuchus.md) | Brackwasser | Apex-Lauerer | Leistenkrokodil |
| [Deinocheirus](kreaturen/deinocheirus.md) | Brackwasser | Pflanzenfresser | Flusspferd |
| [Sarcosuchus](kreaturen/sarcosuchus.md) | Süßwasser | Lauerer, wandert an Land von Tümpel zu Tümpel | Sumpfkrokodil |
| [Riesensalamander](kreaturen/riesensalamander.md) (Mod: Japanese Giant Salamander von Divine Beasts) | Süßwasser | ruhiger Lauerer | Japanischer Riesensalamander |

## Flieger

Jeder Flieger hat eine Nische, die zu seinen Fähigkeiten passt. Der Hatzegopteryx duldet keinen anderen Flieger in seinem Revier, darum teilen sie sich den Himmel so auf:

| Flieger | Ökosysteme | Nische | Passende Fähigkeiten | Lebt wie |
|---|---|---|---|---|
| [Hatzegopteryx](kreaturen/hatzegopteryx.md) | Wald, Berge, Savanne, Wüste | Greifvogel: packt Beute und trägt sie fort, Herr des Himmels | Grab, Wing Beat, Peck | Steinadler |
| [Quetzalcoatlus](kreaturen/quetzalcoatlus.md) | Tropisch | Jäger zu Fuß, fliegt nur, um weite Strecken zu überbrücken | Punch, Skewer, Thermal Winds | Marabu |
| [Tropeognathus](kreaturen/tropeognathus.md) | über dem Ozean, landet nur in Coastal Bluffs | Fischer auf hoher See | Fisher, Hydrodynamic Wings, Diving Snap | Albatros |
| [Thalassodromeus](kreaturen/thalassodromeus.md) | Delta | Fischer im Schwarm am Fluss, Rabe der Werwölfe | Nictitating Membrane, Dive Bomb, Flock Migration | Kolkrabe, fischt wie eine Möwe |
| [Rhamphorhynchus](kreaturen/rhamphorhynchus.md) | Delta | Putzer auf den Amargasaurus, Fischer, für niemanden eine Gefahr | Attach, Scab Picker, Spear Fishing, Webbed Feet | Madenhacker |
| [Microraptor](kreaturen/microraptor.md) (Gleiter) | Wald | lebt in den Baumkronen, Späher der Großen | Broad Wingspan, Cheer Up, ahmt Rufe nach | Gleithörnchen |

Die Namen der Fähigkeiten stammen aus den Stat-Listen in `data/reference/baselines.json`.

## Geparkt

Noch nicht entschieden:

- Pteranodon (Mod) als Flieger der Küste, wie ein Fregattvogel. Nur, wenn er dazukommt.
- Latenivenatrix: Als Katze fand sie im Wald fast nur Durchzügler und Kälber, ihren Platz hat der Alioramus übernommen. Sie kommt zurück, wenn es im Wald Kleintiere am Boden gibt.
- Bewusst ausgelassen: Dilophosaurus, Livyatan (das Modell gefällt nicht), ein Urwal (keine passende Mod)
- Bewusst ausgelassen: Compsognathus, für ihn fehlt eine Rolle, die ein Spieler gern spielt

## Vorlagen

- [Ökosystem](oekosysteme/_vorlage.md)
- [Kreatur](kreaturen/_vorlage.md)
