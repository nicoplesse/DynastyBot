# Profil-Richtlinien: Begriffe

Die festen Begriffe für jedes Profil. Jede Kreatur bekommt eine Größenklasse, eine Ernährung, eine Rolle im Ökosystem und ein Primary.

## Größenklassen und Wachstum

- **Sechs Größenklassen.** Die Klasse legt fest, wie lange eine Kreatur bis Subadult braucht. Bis Adult braucht sie danach noch einmal halb so lange.
- **Wie bei Dynasty.** Die Dynasty-Profile teilen alle Playables in sechs Stufen mit genau diesen Minuten ein, von Tiny bis Giant. Die Klassen übernehmen diese Einteilung. Die Stufe „Apex“ heißt hier Gigafauna, damit sie nicht mit der Rolle Apex verwechselt wird.

| Größenklasse | Dynasty-Stufe | Bis Subadult | Bis Adult |
|---|---|---|---|
| Mikrofauna | Tiny | 60 min | 90 min |
| Mesofauna | Small | 90 min | 135 min |
| Makrofauna | Medium | 120 min | 180 min |
| Megafauna | Large | 180 min | 270 min |
| Gigafauna | Apex | 240 min | 360 min |
| Terafauna | Giant | 360 min | 540 min |

### Die Wachstumsstufen

Path of Titans hat fünf Stufen: Hatchling, Juvenile, Adolescent, Subadult und Adult. Die Zeit bis Subadult teilt sich 1 : 2 : 3 auf. Der Hatchling wächst schnell, jede Stufe danach dauert länger. Als Subadult bleibt man so lange wie als Adolescent, dann ist man Adult.

| Größenklasse | Hatchling | Juvenile | Adolescent | Subadult | Bis Adult |
|---|---|---|---|---|---|
| Mikrofauna | 10 min | 20 min | 30 min | 30 min | 90 min |
| Mesofauna | 15 min | 30 min | 45 min | 45 min | 135 min |
| Makrofauna | 20 min | 40 min | 60 min | 60 min | 180 min |
| Megafauna | 30 min | 60 min | 90 min | 90 min | 270 min |
| Gigafauna | 40 min | 80 min | 120 min | 120 min | 360 min |
| Terafauna | 60 min | 120 min | 180 min | 180 min | 540 min |

### Herbivoren und Piscivoren wachsen schneller

Frisst eine Kreatur ausschließlich Pflanzen oder ausschließlich Critter, sinkt ihre Wachstumszeit um 20 %. Das gilt für jede Stufe.

| Größenklasse | Bis Subadult | Subadult bis Adult | Bis Adult |
|---|---|---|---|
| Mikrofauna | 48 min | 24 min | 72 min |
| Mesofauna | 72 min | 36 min | 108 min |
| Makrofauna | 96 min | 48 min | 144 min |
| Megafauna | 144 min | 72 min | 216 min |
| Gigafauna | 192 min | 96 min | 288 min |
| Terafauna | 288 min | 144 min | 432 min |

### Umsetzung im Spiel (Vorschlag)

- **Ein Wert je Stufe.** Das Tempo steuert die CurveOverride `<Art>.Core.GrowthPerSecond` (siehe [Server-Stats](server-stats.md)). Umfasst jede Stufe gleich viel Wachstum, verhalten sich die Werte für Hatchling, Juvenile, Adolescent und Subadult wie 3 : 1,5 : 1 : 1. Den Grundwert bestimmt die Größenklasse.
- **Herbivoren und Piscivoren:** den 1,25-fachen Wert. Dann sinkt die Zeit um genau 20 %.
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
| **Piscivore** | nur Critter, meistens Fisch. Critter sind die kleinen KI-Tiere wie Fische und Kleintiere, keine Playables |
| **Filterfeeder** | filtert Plankton und kleine Fische aus dem Wasser, heute nur der Leedsichthys |

- **Schneller wachsen:** Herbivoren und Piscivoren wachsen 20 % schneller, siehe oben.
- **Piscivoren heute:** Ausschließlich Fisch fressen nur [Tropeognathus](kreaturen/tropeognathus.md) und [Himalayasaurus](kreaturen/himalayasaurus.md). [Rhamphorhynchus](kreaturen/rhamphorhynchus.md) und [Austroraptor](kreaturen/austroraptor.md) fressen dazu Aas und sind damit Carnivoren. Der [Thalassodromeus](kreaturen/thalassodromeus.md) jagt außerdem den Rhamphorhynchus.

## Rollen im Ökosystem

Jede Kreatur hat eine dieser drei Rollen: Territorial, Sedentary oder Nomadic. Apex kommt bei den Spitzen eines Ökosystems dazu (Vorschlag).

### Apex

- **Eintragen im Discord.** Wer einen Apex spielt, trägt sich dort ein.
- **Alter und Tod.** Nach 72 Stunden Spielzeit des Charakters kommt der Dino ins Alter. Nach einer weiteren Stunde Spielzeit stirbt er.
- **Wer Apex ist:** die Apex-Jäger und Apex-Pflanzenfresser jedes Ökosystems (siehe [README](README.md#ökosysteme)), im Wasser Tylosaurus und Deinosuchus.

### Territorial

- **Zwei Gebiete.** Ein territorialer Dino hat ein Core Territory und ein Outer Territory, jedes Small, Medium oder Large.
- **Core Territory:** Hier liegen Lager und Nest, hier bist du die meiste Zeit.
- **Outer Territory:** Darin jagst und streifst du. Es überschneidet sich mit den Gebieten deiner Nachbarn.
- **Was geduldet wird, steht im Profil.** Jedes Profil sagt, wen du im Core Territory duldest und wen im Outer Territory.
- **Auf der Karte:** Ein Core Territory der Größe Large ist auf der Karte klar eingezeichnet. Wie Small und Medium markiert werden, ist noch offen.
- **Größen (Vorschlag):** Small ist ein POI mit seiner Umgebung, Medium ein Teil eines Ökosystems mit zwei bis drei POIs, Large ein ganzes Gebiet wie der Cedrus Forest.
- **Heute territorial:** [Achillobator](kreaturen/achillobator.md), [Utahraptor](kreaturen/utahraptor.md) und [Allosaurus](kreaturen/allosaurus.md). Ihr Kerngebiet wird das Core Territory, ihr Streifgebiet das Outer Territory. Vorschlag für die Größen: Allosaurus Core Large (der Cedrus Forest), Achillobator Core Medium, Utahraptor Core Small (sein Felshang), alle drei Outer Large.

### Sedentary (Vorschlag)

- **Sesshaft ohne Revier.** Ein sesshafter Dino bleibt das ganze Jahr in seinem Primary, beansprucht aber kein Gebiet. Er teilt den Platz mit Artgenossen und zieht innerhalb seines Ökosystems umher, ohne einer Route zu folgen.

### Nomadic

- **Feste Routen.** Ein Nomade hat immer klare Migrationsrouten. Sie müssen eingehalten werden, bis auf einzelne Roamings.
- **Heute nomadisch:** die fünf Wanderer (Parasaurolophus, Barsboldia, Iguanodon, Camptosaurus, Struthiomimus), Apatosaurus und Argentinosaurus auf dem Weg zum Nisten und der Megalodon, der in der Kältezeit ins Brackwasser zieht.

## Ökosysteme: Primary und Secondary

- **Ein Primary, manchmal ein Secondary.** Jede Kreatur hat genau ein Primary. Manche haben dazu ein Secondary.
- **Nur im Primary:** nisten, balzen und ein Territory beanspruchen.
- **Im Secondary:** leben, jagen, fressen und ruhen.
- **Varianten:** Jede Variante hat ihr eigenes Primary, so wie die drei des [Megalania](kreaturen/megalania.md).
- **Ein Wort für jede Sache (Vorschlag):** Die Profile schreiben heute „(Kerngebiet)“ hinter ihr Primary. Daraus wird „(Primary)“, damit Kerngebiet nur noch das Core Territory meint.

## Im Profil (Vorschlag)

Der Kopf jedes Profils bekommt drei neue Zeilen:

- **Größenklasse:** z. B. Makrofauna
- **Ernährung:** z. B. Carnivore
- **Rolle im Ökosystem:** z. B. Territorial, Core Territory Medium, Outer Territory Large

Die Zeile Ökosysteme nennt Primary und Secondary. Territoriale Dinos sagen unter „Dein Revier“, was sie in welchem Gebiet dulden. Nomaden beschreiben ihre Route.

## Noch zu klären

- **Apex:** Zählen die Apex-Pflanzenfresser auch? Zählen die 72 Stunden ab dem Schlüpfen oder ab Adult? Ist Apex eine Rolle für sich oder kommt sie zu Territorial, Sedentary oder Nomadic dazu?
- **Piscivore:** Darf ein Piscivore auch Aas fressen? Dann wären Rhamphorhynchus und Austroraptor Piscivoren.
- **Filterfeeder:** Wächst der Leedsichthys auch 20 % schneller?
- **Allesfresser** fehlen in der Liste. Metriacanthosaurus (Aas und Pilze) und Microraptor (Aas, Insekten, Eier) stehen bei den Carnivoren.
- **Nisten außerhalb des Primary:** Apatosaurus und Argentinosaurus leben in Savanne und Wüste, nisten aber auf Volcano Islands in den Tropen. Der Tropeognathus lebt über dem Ozean und nistet in den Coastal Bluffs. Entweder wird der Nistplatz ihr Primary, oder sie bekommen eine Ausnahme.
- **Wanderer mit zwei Zuhause:** In der Regenzeit brütet der Parasaurolophus heute in Savanne und Delta, die Barsboldia in Tropen und Delta, der Iguanodon in Wald und Bergen. Jeder braucht ein Primary.
- **Roamings:** Wie oft und wie weit darf ein Nomade von seiner Route abweichen?
- **Small und Medium:** Wie werden sie auf der Karte markiert?
