# Profil-Richtlinien: Begriffe

Die festen Begriffe für jedes Profil. Jede Kreatur bekommt eine Größenklasse, eine Ernährung und eine Gebietsart. Die Spitzen jedes Ökosystems sind dazu Apex. Diese vier Dinge hängen nicht voneinander ab.

## Größenklassen und Wachstum

- **Sechs Größenklassen.** Die Klasse legt fest, wie lange eine Kreatur vom Hatchling über Juvenile und Adolescent bis Subadult braucht. Diese Zeit heißt hier A.
- **Von Subadult bis Adult noch einmal A.** Bis Adult braucht eine Kreatur also doppelt so lange wie bis Subadult.
- **Wie bei Dynasty.** Die Dynasty-Profile nennen für alle Playables genau diese Minuten. Die Einordnung unten ist daraus übernommen.
- **Apex ist keine Größenklasse.** Der Daspletosaurus ist Megafauna und trotzdem Apex der Wüste.

| Größenklasse | Bis Subadult (A) | Subadult bis Adult | Bis Adult |
|---|---|---|---|
| Mikrofauna | 60 min | 60 min | 120 min |
| Mesofauna | 90 min | 90 min | 180 min |
| Makrofauna | 120 min | 120 min | 240 min |
| Megafauna | 180 min | 180 min | 360 min |
| Gigafauna | 240 min | 240 min | 480 min |
| Terafauna | 360 min | 360 min | 720 min |

### Die Wachstumsstufen

Path of Titans hat fünf Stufen: Hatchling, Juvenile, Adolescent, Subadult und Adult. A teilt sich 1 : 2 : 3 auf Hatchling, Juvenile und Adolescent auf. Der Hatchling wächst schnell, jede Stufe danach dauert länger. Als Subadult bleibt man so lange wie in allen Stufen davor zusammen, dann ist man Adult.

| Größenklasse | Hatchling | Juvenile | Adolescent | Subadult | Bis Adult |
|---|---|---|---|---|---|
| Mikrofauna | 10 min | 20 min | 30 min | 60 min | 120 min |
| Mesofauna | 15 min | 30 min | 45 min | 90 min | 180 min |
| Makrofauna | 20 min | 40 min | 60 min | 120 min | 240 min |
| Megafauna | 30 min | 60 min | 90 min | 180 min | 360 min |
| Gigafauna | 40 min | 80 min | 120 min | 240 min | 480 min |
| Terafauna | 60 min | 120 min | 180 min | 360 min | 720 min |

### Herbivoren, Piscivoren und Filterfeeder wachsen schneller

Ist eine Kreatur ausschließlich Herbivore, Piscivore oder Filterfeeder, sinkt ihre Wachstumszeit um 20 %. Das gilt für jede Stufe.

| Größenklasse | Hatchling | Juvenile | Adolescent | Subadult | Bis Adult |
|---|---|---|---|---|---|
| Mikrofauna | 8 min | 16 min | 24 min | 48 min | 96 min |
| Mesofauna | 12 min | 24 min | 36 min | 72 min | 144 min |
| Makrofauna | 16 min | 32 min | 48 min | 96 min | 192 min |
| Megafauna | 24 min | 48 min | 72 min | 144 min | 288 min |
| Gigafauna | 32 min | 64 min | 96 min | 192 min | 384 min |
| Terafauna | 48 min | 96 min | 144 min | 288 min | 576 min |

### Umsetzung im Spiel (Vorschlag)

- **Ein Wert je Stufe.** Das Tempo steuert die CurveOverride `<Art>.Core.GrowthPerSecond` (siehe [Server-Stats](server-stats.md)). Umfasst jede Stufe gleich viel Wachstum, verhalten sich die Werte für Hatchling, Juvenile, Adolescent und Subadult wie 6 : 3 : 2 : 1. Den Grundwert bestimmt die Größenklasse.
- **Herbivoren, Piscivoren und Filterfeeder:** den 1,25-fachen Wert. Dann sinkt die Zeit um genau 20 %.
- **Im Spiel prüfen:** wo die Grenzen der Stufen liegen und wie `GrowthPerSecond` mit `GlobalPassiveGrowthPerMinute` zusammenspielt.

### Wer in welcher Klasse ist

Übernommen aus den Dynasty-Profilen. Kreaturen ohne Dynasty-Profil sind als Vorschlag eingeordnet.

| Größenklasse | Land und Luft | Wasser |
|---|---|---|
| Mikrofauna | [Rhamphorhynchus](kreaturen/rhamphorhynchus.md), [Microraptor](kreaturen/microraptor.md) | |
| Mesofauna | [Deinonychus](kreaturen/deinonychus.md), [Latenivenatrix](kreaturen/latenivenatrix.md), [Psittacosaurus](kreaturen/psittacosaurus.md), [Dryosaurus](kreaturen/dryosaurus.md), [Camptosaurus](kreaturen/camptosaurus.md), [Struthiomimus](kreaturen/struthiomimus.md), [Pachycephalosaurus](kreaturen/pachycephalosaurus.md), [Thalassodromeus](kreaturen/thalassodromeus.md), [Tropeognathus](kreaturen/tropeognathus.md) | |
| Makrofauna | [Achillobator](kreaturen/achillobator.md), [Utahraptor](kreaturen/utahraptor.md), [Alioramus](kreaturen/alioramus.md), [Ceratosaurus](kreaturen/ceratosaurus.md), [Concavenator](kreaturen/concavenator.md), [Metriacanthosaurus](kreaturen/metriacanthosaurus.md), [Megalania](kreaturen/megalania.md), [Citipati](kreaturen/citipati.md), [Tenontosaurus](kreaturen/tenontosaurus.md), [Kentrosaurus](kreaturen/kentrosaurus.md), [Lurdusaurus](kreaturen/lurdusaurus.md), [Styracosaurus](kreaturen/styracosaurus.md), [Albertaceratops](kreaturen/albertaceratops.md), [Lambeosaurus](kreaturen/lambeosaurus.md), [Anodontosaurus](kreaturen/anodontosaurus.md), [Nasutoceratops](kreaturen/nasutoceratops.md) (Vorschlag), [Miragaia](kreaturen/miragaia.md) (Vorschlag) | [Austroraptor](kreaturen/austroraptor.md), Kaiwhekea, Eurhinosaurus |
| Megafauna | [Yutyrannus](kreaturen/yutyrannus.md), [Daspletosaurus](kreaturen/daspletosaurus.md), [Pycnonemosaurus](kreaturen/pycnonemosaurus.md), [Allosaurus](kreaturen/allosaurus.md), [Maip](kreaturen/maip.md), [Torvosaurus](kreaturen/torvosaurus.md), [Suchomimus](kreaturen/suchomimus.md), [Iguanodon](kreaturen/iguanodon.md), [Pachyrhinosaurus](kreaturen/pachyrhinosaurus.md), [Yunnanosaurus](kreaturen/yunnanosaurus.md), [Amargasaurus](kreaturen/amargasaurus.md), [Stegosaurus](kreaturen/stegosaurus.md), [Hatzegopteryx](kreaturen/hatzegopteryx.md), [Quetzalcoatlus](kreaturen/quetzalcoatlus.md) | Sarcosuchus |
| Gigafauna | [Tyrannosaurus](kreaturen/tyrannosaurus.md), [Giganotosaurus](kreaturen/giganotosaurus.md), [Tyrannotitan](kreaturen/tyrannotitan.md), [Eotriceratops](kreaturen/eotriceratops.md), [Therizinosaurus](kreaturen/therizinosaurus.md), [Parasaurolophus](kreaturen/parasaurolophus.md), [Barsboldia](kreaturen/barsboldia.md), [Apatosaurus](kreaturen/apatosaurus.md) | [Spinosaurus](kreaturen/spinosaurus.md), Deinosuchus, Deinocheirus, Tylosaurus, Leedsichthys, [Megalodon](kreaturen/megalodon.md) (Vorschlag), [Himalayasaurus](kreaturen/himalayasaurus.md) (Vorschlag) |
| Terafauna | [Argentinosaurus](kreaturen/argentinosaurus.md) | |

- **Microraptor:** Bei Dynasty ist er Tiny, wächst aber 90 statt 60 Minuten. Hier steht er in der Mikrofauna.
- **Ohne Dynasty-Profil:** Nasutoceratops (Kampfgewicht 3200) und Miragaia passen zu Makrofauna, Megalodon (6000) und Himalayasaurus zu Gigafauna. Der Riesensalamander ist noch offen.

## Ernährung

| Ernährung | Frisst |
|---|---|
| **Carnivore** | Fleisch: Beute, Aas, Eier |
| **Herbivore** | nur Pflanzen |
| **Piscivore** | Critter, meistens Fisch, und Aas. Critter sind die kleinen KI-Tiere wie Fische und Kleintiere. Ein Piscivore jagt keine anderen Spieler |
| **Filterfeeder** | filtert Plankton und kleine Fische aus dem Wasser, heute nur der Leedsichthys |

- **Schneller wachsen:** Herbivoren, Piscivoren und Filterfeeder wachsen 20 % schneller, siehe oben.
- **Piscivoren heute:** [Tropeognathus](kreaturen/tropeognathus.md), [Himalayasaurus](kreaturen/himalayasaurus.md), [Rhamphorhynchus](kreaturen/rhamphorhynchus.md) und [Austroraptor](kreaturen/austroraptor.md).
- **Fischer, die auch Spieler jagen, sind Carnivoren:** Der [Thalassodromeus](kreaturen/thalassodromeus.md) jagt den Rhamphorhynchus, der [Concavenator](kreaturen/concavenator.md) junge Lurdusaurus und Kentrosaurus. Ebenso [Suchomimus](kreaturen/suchomimus.md) und [Spinosaurus](kreaturen/spinosaurus.md).

## Ecosystem-Rolle: Apex

- **Unabhängig von Größe und Gebietsart.** Apex sind die Spitzen eines Ökosystems, egal wie groß sie sind. Ein Apex kann territorial, sedentary oder nomadic sein.
- **Eintragen im Discord.** Wer einen Apex spielt, trägt sich dort ein.
- **Alter und Tod.** Nach 72 Stunden Spielzeit des Charakters kommt der Dino ins Alter. Nach einer weiteren Stunde Spielzeit stirbt er.
- **Wer Apex ist:** die Apex-Jäger und die Apex-Pflanzenfresser jedes Ökosystems (siehe [README](README.md#ökosysteme)), im Wasser Tylosaurus und Deinosuchus.

## Gebietsarten

Jede Kreatur hat eine dieser drei Gebietsarten. Bei manchen hängt sie von der Jahreszeit ab, das steht dann im Profil.

### Territorial

- **Zwei Gebiete.** Ein territorialer Dino hat ein Core Territory und ein Outer Territory, jedes Small, Medium oder Large. Die Größen stehen im Profil.
- **Core Territory:** Hier liegen Lager und Nest, hier bist du die meiste Zeit.
- **Outer Territory:** Darin jagst und streifst du. Es überschneidet sich mit den Gebieten deiner Nachbarn.
- **Was geduldet wird, steht im Profil.** Jedes Profil sagt, wen du im Core Territory duldest und wen im Outer Territory.
- **Nur im Primary** beanspruchst du ein Territory.
- **Wo, ist frei.** Ein Core Territory der Größe Large ist auf der Karte klar eingezeichnet. Small und Medium suchst du dir selbst aus.
- **Größen ohne Ortsvorgabe (Vorschlag):** Gemessen wird, wie lange du im eigenen Trab quer durch dein Gebiet brauchst. Small etwa eine Minute, Medium etwa drei Minuten. Wer schneller ist, hat ein größeres Gebiet. Die Zeiten im Spiel ausprobieren.
- **Small und Medium zeigen (Vorschlag):** Du kreist dein Gebiet auf einem Kartenausschnitt ein und stellst es in den Discord. Im Spiel rufst du, wenn du die Grenze überquerst, so wie der Achillobator an seinen Markierstellen.
- **Heute territorial:** [Achillobator](kreaturen/achillobator.md), [Utahraptor](kreaturen/utahraptor.md) und [Allosaurus](kreaturen/allosaurus.md). Ihre Profile beschreiben Core und Outer Territory, die Größen fehlen noch.

### Sedentary

- **Sesshaft ohne Territory.** Ein sesshafter Dino hat ein Primary und eventuell ein Secondary. Er darf das Primary verlassen. Nisten und balzen darf er nur dort.

### Nomadic

- **Feste Routen.** Ein Nomade hat immer klare Migrationsrouten. Sie müssen eingehalten werden, bis auf einzelne Roamings.
- **Kein Primary, kein Secondary.** Wo ein Nomade lebt, hängt von der Jahreszeit ab. Wo er nistet und balzt, steht in seinem Profil.
- **Heute nomadisch:** die fünf Wanderer (Parasaurolophus, Barsboldia, Iguanodon, Camptosaurus, Struthiomimus). In der Regenzeit sind sie in ihrem Zuhause und brüten dort. Dazu der [Megalodon](kreaturen/megalodon.md), der in der Kältezeit ins Brackwasser zieht.

## Ökosysteme: Primary und Secondary

- **Ein Primary, manchmal ein Secondary.** Territoriale und sesshafte Kreaturen haben genau ein Primary. Manche haben dazu ein Secondary. Nomaden haben keins von beiden.
- **Nur im Primary:** nisten, balzen und ein Territory beanspruchen.
- **Ausnahmen stehen im Profil.** Apatosaurus und Argentinosaurus haben die Savanne als Primary und nisten auf Volcano Islands in den Tropen. Der Tropeognathus lebt über dem Ozean und balzt und nistet in den Coastal Bluffs.
- **Varianten:** Jede Variante hat ihr eigenes Primary, so wie die drei des [Megalania](kreaturen/megalania.md).
- **Im Profil:** „(Primary)“ und „(Secondary)“ stehen hinter dem Ökosystem. Das Wort Kerngebiet gibt es dafür nicht mehr.

## Im Profil (Vorschlag)

Der Kopf jedes Profils bekommt neue Zeilen:

- **Größenklasse:** z. B. Makrofauna
- **Ernährung:** z. B. Carnivore
- **Gebietsart:** z. B. Territorial, Core Territory Medium, Outer Territory Large
- **Apex:** nur bei den Apex eines Ökosystems, mit dem Ökosystem

Die Zeile Ökosysteme nennt Primary und Secondary, bei Nomaden die Route. Territoriale Dinos sagen unter „Dein Revier“, wen sie in welchem Gebiet dulden.

## Noch zu klären

- **Apex:** Zählen die 72 Stunden ab dem Schlüpfen oder ab Adult?
- **Allesfresser:** Metriacanthosaurus (Aas und Pilze) und Microraptor (Aas, Insekten, Eier) stehen bei den Carnivoren.
- **Territory-Größen:** Passen die Trabzeiten, oder soll die Größe anders bestimmt werden?
