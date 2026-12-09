# Profil-Richtlinien: Begriffe

Die festen Begriffe für jedes Profil. Jede Kreatur bekommt eine Größenklasse, eine Ernährung und eine Gebietsart. Die Spitzen jedes Ökosystems sind dazu Apex. Diese vier Dinge hängen nicht voneinander ab. Dazu kommen Tags für Jagd und Verteidigung, ein Schedule und das Verhalten in den Seasons.

**Dynasty ist nur eine grobe Referenz.** Wir übernehmen nichts einfach aus den Dynasty-Profilen und -Karten. Entscheidend sind die Vorbilder und Profile auf unserem Server.

## Größenklassen und Wachstum

- **Sechs Größenklassen.** Die Klasse legt fest, wie lange eine Kreatur vom Hatchling über Juvenile und Adolescent bis Subadult braucht. Diese Zeit heißt hier A.
- **Von Subadult bis Adult noch einmal A.** Bis Adult braucht eine Kreatur also doppelt so lange wie bis Subadult.
- **Eigener Server, eigene Werte.** Welche Kreatur in welcher Klasse ist, steht unten und in ihrem Profil.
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

Wer noch ohne feste Klasse ist, steht als Vorschlag drin.

| Größenklasse | Land und Luft | Wasser |
|---|---|---|
| Mikrofauna | [Rhamphorhynchus](kreaturen/rhamphorhynchus.md), [Microraptor](kreaturen/microraptor.md) | |
| Mesofauna | [Deinonychus](kreaturen/deinonychus.md), [Latenivenatrix](kreaturen/latenivenatrix.md), [Psittacosaurus](kreaturen/psittacosaurus.md), [Dryosaurus](kreaturen/dryosaurus.md), [Camptosaurus](kreaturen/camptosaurus.md), [Struthiomimus](kreaturen/struthiomimus.md), [Pachycephalosaurus](kreaturen/pachycephalosaurus.md), [Thalassodromeus](kreaturen/thalassodromeus.md), [Tropeognathus](kreaturen/tropeognathus.md) | |
| Makrofauna | [Achillobator](kreaturen/achillobator.md), [Utahraptor](kreaturen/utahraptor.md), [Alioramus](kreaturen/alioramus.md), [Ceratosaurus](kreaturen/ceratosaurus.md), [Concavenator](kreaturen/concavenator.md), [Metriacanthosaurus](kreaturen/metriacanthosaurus.md), [Megalania](kreaturen/megalania.md), [Citipati](kreaturen/citipati.md), [Tenontosaurus](kreaturen/tenontosaurus.md), [Kentrosaurus](kreaturen/kentrosaurus.md), [Lurdusaurus](kreaturen/lurdusaurus.md), [Styracosaurus](kreaturen/styracosaurus.md), [Albertaceratops](kreaturen/albertaceratops.md), [Lambeosaurus](kreaturen/lambeosaurus.md), [Anodontosaurus](kreaturen/anodontosaurus.md), [Nasutoceratops](kreaturen/nasutoceratops.md) (Vorschlag), [Miragaia](kreaturen/miragaia.md) (Vorschlag) | [Austroraptor](kreaturen/austroraptor.md), [Kaiwhekea](kreaturen/kaiwhekea.md), [Eurhinosaurus](kreaturen/eurhinosaurus.md) |
| Megafauna | [Yutyrannus](kreaturen/yutyrannus.md), [Daspletosaurus](kreaturen/daspletosaurus.md), [Pycnonemosaurus](kreaturen/pycnonemosaurus.md), [Allosaurus](kreaturen/allosaurus.md), [Maip](kreaturen/maip.md), [Torvosaurus](kreaturen/torvosaurus.md), [Suchomimus](kreaturen/suchomimus.md), [Iguanodon](kreaturen/iguanodon.md), [Pachyrhinosaurus](kreaturen/pachyrhinosaurus.md), [Yunnanosaurus](kreaturen/yunnanosaurus.md), [Amargasaurus](kreaturen/amargasaurus.md), [Stegosaurus](kreaturen/stegosaurus.md), [Hatzegopteryx](kreaturen/hatzegopteryx.md), [Quetzalcoatlus](kreaturen/quetzalcoatlus.md) | [Sarcosuchus](kreaturen/sarcosuchus.md) |
| Gigafauna | [Tyrannosaurus](kreaturen/tyrannosaurus.md), [Giganotosaurus](kreaturen/giganotosaurus.md), [Tyrannotitan](kreaturen/tyrannotitan.md), [Eotriceratops](kreaturen/eotriceratops.md), [Therizinosaurus](kreaturen/therizinosaurus.md), [Parasaurolophus](kreaturen/parasaurolophus.md), [Barsboldia](kreaturen/barsboldia.md), [Apatosaurus](kreaturen/apatosaurus.md) | [Spinosaurus](kreaturen/spinosaurus.md), [Deinosuchus](kreaturen/deinosuchus.md), [Deinocheirus](kreaturen/deinocheirus.md), [Tylosaurus](kreaturen/tylosaurus.md), [Leedsichthys](kreaturen/leedsichthys.md), [Megalodon](kreaturen/megalodon.md), [Himalayasaurus](kreaturen/himalayasaurus.md) |
| Terafauna | [Argentinosaurus](kreaturen/argentinosaurus.md) | |

- **Noch ohne feste Klasse:** Nasutoceratops (Kampfgewicht 3200) und Miragaia passen zu Makrofauna. Der [Riesensalamander](kreaturen/riesensalamander.md) ist noch offen.

## Ernährung

| Ernährung | Frisst |
|---|---|
| **Carnivore** | Fleisch: Beute, Aas, Eier |
| **Herbivore** | nur Pflanzen |
| **Piscivore** | Critter, meistens Fisch, und Aas. Critter sind die kleinen KI-Tiere wie Fische und Kleintiere. Ein Piscivore jagt keine anderen Spieler |
| **Filterfeeder** | filtert Plankton und kleine Fische aus dem Wasser, heute nur der [Leedsichthys](kreaturen/leedsichthys.md) |

- **Schneller wachsen:** Herbivoren, Piscivoren und Filterfeeder wachsen 20 % schneller, siehe oben.
- **Piscivoren heute:** [Tropeognathus](kreaturen/tropeognathus.md), [Himalayasaurus](kreaturen/himalayasaurus.md), [Rhamphorhynchus](kreaturen/rhamphorhynchus.md), [Austroraptor](kreaturen/austroraptor.md), [Kaiwhekea](kreaturen/kaiwhekea.md), [Eurhinosaurus](kreaturen/eurhinosaurus.md) und der [Riesensalamander](kreaturen/riesensalamander.md).
- **Keine Allesfresser.** Wer neben Fleisch auch Pilze oder Insekten frisst, ist Carnivore, so wie Metriacanthosaurus und Microraptor.
- **Fischer, die auch Spieler jagen, sind Carnivoren:** Der [Thalassodromeus](kreaturen/thalassodromeus.md) jagt den Rhamphorhynchus, der [Concavenator](kreaturen/concavenator.md) junge Lurdusaurus und Kentrosaurus. Ebenso [Suchomimus](kreaturen/suchomimus.md) und [Spinosaurus](kreaturen/spinosaurus.md).

## Ecosystem-Rolle: Apex

- **Unabhängig von Größe und Gebietsart.** Apex sind die Spitzen eines Ökosystems, egal wie groß sie sind. Ein Apex kann territorial, sedentary oder nomadic sein.
- **Eintragen im Discord.** Wer einen Apex spielt, trägt sich dort ein.
- **Alter und Tod.** Nach 72 Stunden Spielzeit des Charakters, gezählt ab dem Schlüpfen, kommt der Dino ins Alter. Nach einer weiteren Stunde Spielzeit stirbt er.
- **Wer Apex ist:** die Apex-Jäger und die Apex-Pflanzenfresser jedes Ökosystems (siehe [README](README.md#ökosysteme)), im Wasser Tylosaurus und Deinosuchus.

## Gebietsarten

Jede Kreatur hat eine dieser drei Gebietsarten. Bei manchen hängt sie von der Jahreszeit oder vom Geschlecht ab, das steht dann im Profil. Beim Tyrannosaurus sind die Männchen territorial, die Weibchen sesshaft. Beim Giganotosaurus ist das Rudel territorial, junge Männchen ohne Rudel sind sesshaft.

### Territorial

- **Zwei Gebiete.** Ein territorialer Dino hat ein Core Territory und ein Outer Territory, jedes Small, Medium oder Large. Die Größen stehen im Profil.
- **Core Territory:** Hier liegen Lager und Nest, hier bist du die meiste Zeit.
- **Outer Territory:** Darin jagst und streifst du. Es überschneidet sich mit den Gebieten deiner Nachbarn.
- **Was geduldet wird, steht im Profil.** Jedes Profil sagt, wen du im Core Territory duldest und wen im Outer Territory.
- **Nur im Primary** beanspruchst du ein Territory.
- **Wo, ist frei.** Ein Core Territory der Größe Large ist auf der Karte klar eingezeichnet. Small und Medium suchst du dir selbst aus.
- **Größen ohne Ortsvorgabe (vorläufig):** Gemessen wird, wie lange du im eigenen Trab quer durch dein Gebiet brauchst. Small etwa eine Minute, Medium etwa drei Minuten. Wer schneller ist, hat ein größeres Gebiet. Die Zeiten im Spiel ausprobieren.
- **Small und Medium zeigen (Vorschlag):** Du kreist dein Gebiet auf einem Kartenausschnitt ein und stellst es in den Discord. Im Spiel rufst du, wenn du die Grenze überquerst, so wie der Achillobator an seinen Markierstellen.
- **Wer territorial ist,** steht im Profil, zusammen mit den Größen von Core und Outer Territory.

### Sedentary

- **Sesshaft ohne Territory.** Ein sesshafter Dino hat ein Primary und eventuell ein Secondary. Er darf das Primary verlassen. Nisten und balzen darf er nur dort.

### Nomadic

- **Feste Routen.** Ein Nomade hat immer klare Migrationsrouten. Sie müssen eingehalten werden, bis auf einzelne Roamings.
- **Die Migrationskarte** mit allen Routen ist noch offen. Bis dahin steht in den Profilen keine Route.
- **Kein Primary, kein Secondary.** Solange ein Tier nomadisch ist, hat es weder Primary noch Secondary. Wo es nistet und balzt, steht in seinem Profil.
- **Nomaden auf Zeit.** Die Gebietsart kann mit der Season wechseln. Der Iguanodon ist in der Regenzeit sesshaft und brütet zu Hause, in der Trocken- und Kältezeit zieht er als Nomade.
- **Heute nomadisch:** die fünf Wanderer (Parasaurolophus, Barsboldia, Iguanodon, Camptosaurus, Struthiomimus). In der Regenzeit sind sie in ihrem Zuhause und brüten dort. Dazu Apatosaurus und Argentinosaurus ab Subadult und der [Megalodon](kreaturen/megalodon.md), der in der Kältezeit ins Brackwasser zieht.

## Ökosysteme: Primary und Secondary

- **Ein Primary, manchmal ein Secondary.** Territoriale und sesshafte Kreaturen haben genau ein Primary. Manche haben dazu ein Secondary. Nomaden haben keins von beiden.
- **Nur im Primary:** nisten, balzen und ein Territory beanspruchen.
- **Ausnahmen stehen im Profil.** Der Hatzegopteryx und der Komodo-Drache haben ihr Primary überall, wo sie jagen. Der Megalodon ist in der Kältezeit Nomade und hat dann kein Primary, aber das Brackwasser als Secondary.
- **Varianten:** Jede Variante hat ihr eigenes Primary, so wie die drei des [Megalania](kreaturen/megalania.md).
- **Im Profil:** „(Primary)“ und „(Secondary)“ stehen hinter dem Ökosystem. Das Wort Kerngebiet gibt es dafür nicht mehr.

## Höhlen

- **Nur wenige dürfen hinein.** Höhlen gibt es heute nur in der Wüste. Hinein dürfen Albertaceratops, Citipati, Psittacosaurus, Dryosaurus und Deinonychus. Ihre Profile haben die Zeile Höhlen.
- **Meist Schatten oder Versteck.** Albertaceratops und Citipati warten dort die Mittagshitze ab, der Psittacosaurus versteckt sich dort.
- **Ein Revier in der Höhle nur, wo das Vorbild es erklärt.** Der Dryosaurus hat dort sein Core Territory, wie Erdmännchen ihren Bau. Der Deinonychus hat dort seinen Bau, wie der Schakal.
- **Wo die Höhlen liegen,** ist noch offen.

## Hunting-Tags

Jedes Tier kann mehrere Tags haben. Manche gelten nur in bestimmten Lagen, dann steht die Lage dabei, zum Beispiel „Mobbing (als Familie)“.

| Tag | Wer | Regel |
|---|---|---|
| **Persistence Hunting** | Jäger, die ihre Beute meist ausbluten lassen oder bis zur Erschöpfung hetzen | |
| **Ambush Predation** | Jäger, die warten oder leise umherziehen und mit einem tödlichen Angriff töten | |
| **Tandem Hunting** | Jäger, die zu zweit jagen, als Paar oder mit einem festen Partner | Sie dürfen zu zweit jagen und sich zu zweit verteidigen. |
| **Mobbing** | Jäger, die in größeren Gruppen ab drei Tieren jagen | Nur sie dürfen mit ihrer Gruppe jagen. Mit ihrer Gruppe dürfen sie sich auch verteidigen. |
| **Scrounging** | Tiere, die anderen die Beute stehlen | Sie dürfen Beute stehlen, ohne zu challengen. |

- **Ohne Tandem Hunting oder Mobbing** jagt ein Tier allein.
- **Piscivoren** jagen keine Spieler und haben darum keinen Hunting-Tag.

## Prey-Tags

| Tag | Wer | Regel |
|---|---|---|
| **Flighty** | Tiere, die vor einer Gefahr fliehen | Sie fliehen. Sieht ein Tier keinen Ausweg mehr, darf es sich verteidigen. |
| **Cooperative Defense** | Tiere, die sich in ihrer Gruppe verteidigen | Nur sie dürfen sich als Gruppe verteidigen. |
| **Aggressive Defense** | Tiere, die sich angriffslustig verteidigen und selten fliehen | Sie verteidigen sich aktiv und stark und fliehen nicht. |
| **Hyper-aggressive Defense** | extrem aggressive Tiere wie das Flusspferd | Sie dürfen das Aufgeben eines Jägers ignorieren und weiter angreifen. |

- **Auch Jäger haben Prey-Tags (Vorschlag).** Wer kleiner ist, flieht vor den Großen.
- **Jäger in Gruppen:** Wer Tandem Hunting oder Mobbing hat, verteidigt sich mit seiner Gruppe und braucht dafür keine Cooperative Defense. Sein Prey-Tag gilt, wenn er allein ist.

## Schedules

| Schedule | Aktiv |
|---|---|
| **Diurnal** | am Tag |
| **Nocturnal** | in der Nacht |
| **Cathemeral** | zu jeder Zeit, in Phasen über Tag und Nacht verteilt |
| **Crepuscular** | in der Dämmerung, morgens und abends |

- **Außerhalb des Schedules** fährt jedes Tier seine Aktivitäten auf ein Minimum herunter.
- **Gejagt wird nur im aktiven Schedule.**
- **Zwei Schedules sind erwünscht.** Wer in der Dämmerung und nachts unterwegs ist, bekommt Crepuscular und Nocturnal, so wie Deinosuchus und Sarcosuchus.
- **Grundlage:** Der Schedule richtet sich nach dem Vorbild auf unserem Server. Was Dynasty sagt, zählt dafür nicht.

## Seasons

| Season | Was passiert |
|---|---|
| **Rainy Season** (Regenzeit) | Jeder Wanderer ist in seinem eigenen Ökosystem zu Hause und brütet dort. |
| **Dry Season** (Trockenzeit) | Das Futter wird knapp. Die Wanderer ziehen auf Futtersuche über die Karte, nur nicht in die Wüste. Das Wasser wird knapp, an den Wasserstellen wird es gefährlich. |
| **Cold Season** (Kältezeit) | Die Wanderer ziehen zurück nach Hause und suchen unterwegs Schutz vor der Kälte. |

- **Jedes Biom ist anders.** Wie ein Tier auf eine Season reagiert, hängt von seinem Biom ab und steht in seinem Profil.
- **Andere Tags je Season.** Ein Profil kann für eine Season andere Tags oder einen anderen Schedule nennen. Heute schon: Der Anodontosaurus hält in der Kältezeit Winterschlaf, der Giganotosaurus lauert in der Trockenzeit an den Wasserstellen.

## Vorschlag: Tags je Kreatur

Abgeleitet aus Vorbild und Profil. Was schon in einem Profil steht, gilt, die Tabelle wird mitgezogen. Kurz steht Ambush für Ambush Predation und Persistence für Persistence Hunting. Ein Teil der Schedules kam anfangs aus den Dynasty-Profilen. In jeder Ökosystem-Runde wird er nach dem Vorbild neu geprüft.

| Kreatur | Hunting | Prey | Schedule |
|---|---|---|---|
| Achillobator | Ambush | Flighty | Crepuscular, Nocturnal |
| Albertaceratops | | Aggressive Defense | Crepuscular |
| Alioramus | Persistence, Tandem Hunting (als Paar), Mobbing (im Rudel), Scrounging | Flighty | Diurnal, Crepuscular |
| Allosaurus | Ambush | Flighty | Crepuscular, Nocturnal |
| Amargasaurus | | Cooperative Defense, Aggressive Defense (alte Bullen allein) | Diurnal |
| Anodontosaurus | | Aggressive Defense | Crepuscular, Nocturnal, in der Kältezeit keiner |
| Apatosaurus | | Aggressive Defense | Cathemeral |
| Argentinosaurus | | Aggressive Defense | Cathemeral |
| Austroraptor | | Flighty | Crepuscular, Nocturnal |
| Barsboldia | | Cooperative Defense, Aggressive Defense | Crepuscular, Nocturnal |
| Camptosaurus | | Flighty | Diurnal |
| Ceratosaurus | Mobbing, Persistence, Scrounging | Flighty | Crepuscular, Nocturnal |
| Citipati | | Flighty | Diurnal |
| Concavenator | Tandem Hunting (als Paar), Mobbing (als Familie) | Flighty | Diurnal |
| Daspletosaurus | Ambush, Tandem Hunting, Mobbing (als kleine Familie) | Aggressive Defense | Crepuscular, Nocturnal |
| Deinocheirus | | Hyper-aggressive Defense | Crepuscular, Nocturnal |
| Deinonychus | Ambush, Tandem Hunting, Mobbing (als Familie), Scrounging | Flighty | Crepuscular, Nocturnal |
| Deinosuchus | Ambush | Aggressive Defense | Crepuscular, Nocturnal |
| Dryosaurus | | Flighty | Diurnal |
| Eotriceratops | | Aggressive Defense, Cooperative Defense (Kühe mit Kälbern) | Diurnal |
| Eurhinosaurus | | Flighty | Nocturnal |
| Giganotosaurus | Ambush, Mobbing (das Rudel), Tandem Hunting (zwei Männchen) | Aggressive Defense | Crepuscular, Nocturnal |
| Hatzegopteryx | Ambush | Flighty | Diurnal |
| Himalayasaurus | | Flighty, Cooperative Defense (für die Kälber) | Cathemeral |
| Iguanodon | | Cooperative Defense | Cathemeral |
| Kaiwhekea | | Flighty | Cathemeral |
| Kentrosaurus | | Cooperative Defense, Flighty (allein) | Diurnal |
| Lambeosaurus | | Flighty | Diurnal |
| Leedsichthys | | Flighty | Cathemeral |
| Lurdusaurus | | Flighty | Crepuscular |
| Maip | Persistence, Tandem Hunting, Mobbing (zu dritt) | Flighty | Nocturnal |
| Megalania | Baumdrache: Ambush, Scrounging. Komodo-Drache: Ambush, Persistence, Scrounging. Wüstendrache: Ambush, Scrounging | Flighty | Diurnal |
| Megalodon | Ambush | Aggressive Defense | Crepuscular, Diurnal |
| Metriacanthosaurus | Persistence, Scrounging | Flighty | Nocturnal |
| Microraptor | Scrounging | Flighty | Crepuscular, Nocturnal |
| Miragaia | | Aggressive Defense | Nocturnal |
| Nasutoceratops | | Aggressive Defense | Crepuscular |
| Pachycephalosaurus | | Flighty | Diurnal |
| Pachyrhinosaurus | | Cooperative Defense, Aggressive Defense | Cathemeral |
| Parasaurolophus | | Flighty | Cathemeral |
| Psittacosaurus | | Flighty | Diurnal |
| Pycnonemosaurus | Ambush, Tandem Hunting und Mobbing (Männchen) | Flighty | Diurnal |
| Quetzalcoatlus | Ambush, Scrounging | Flighty | Diurnal |
| Rhamphorhynchus | | Flighty | Diurnal |
| Riesensalamander | | Flighty | Nocturnal |
| Sarcosuchus | Ambush | Flighty (an Land) | Crepuscular, Nocturnal |
| Spinosaurus | Ambush | Aggressive Defense | Diurnal, Crepuscular |
| Stegosaurus | | Aggressive Defense | Crepuscular, Nocturnal |
| Struthiomimus | | Flighty | Diurnal |
| Styracosaurus | | Cooperative Defense, Flighty (vor dem Clan) | Diurnal |
| Suchomimus | Ambush | Flighty | Crepuscular, Nocturnal |
| Tenontosaurus | | Flighty, Aggressive Defense (Kühe mit Kälbern) | Crepuscular |
| Thalassodromeus | Mobbing (im Schwarm), Scrounging | Flighty | Diurnal |
| Therizinosaurus | | Aggressive Defense | Diurnal |
| Torvosaurus | Persistence, Mobbing (im Rudel), Tandem Hunting (das Elternpaar) | Flighty | Diurnal, Crepuscular |
| Tropeognathus | | Flighty | Cathemeral |
| Tylosaurus | Ambush | Aggressive Defense | Cathemeral |
| Tyrannosaurus | Ambush | Aggressive Defense | Cathemeral, in der Kältezeit keiner |
| Tyrannotitan | Ambush | Aggressive Defense | Cathemeral |
| Utahraptor | Ambush | Flighty | Crepuscular |
| Yunnanosaurus | | Flighty, Cooperative Defense (für die Kälber) | Crepuscular |
| Yutyrannus | Mobbing, Persistence | Flighty | Crepuscular, Nocturnal |

- **Hyper-aggressive Defense** hat heute nur der Deinocheirus, das Flusspferd im Brackwasser.
- **Barsboldia:** Crepuscular und Nocturnal wie der Kaffernbüffel. Der Maip jagt sie nachts in der Herde. Leichter kommt er an den Amargasaurus heran, der nachts ruht.

## Im Profil (Vorschlag)

Der Kopf jedes Profils bekommt neue Zeilen:

- **Größenklasse:** z. B. Makrofauna
- **Ernährung:** z. B. Carnivore
- **Gebietsart:** z. B. Territorial, Core Territory Medium, Outer Territory Large
- **Apex:** nur bei den Apex eines Ökosystems, mit dem Ökosystem
- **Hunting:** z. B. Ambush Predation, Mobbing (das Rudel), Tandem Hunting (zwei Männchen)
- **Prey:** z. B. Flighty
- **Schedule:** z. B. Crepuscular, Nocturnal
- **Höhlen:** nur bei denen, die hinein dürfen, mit dem Zweck

Die Zeile Ökosysteme nennt Primary und Secondary, bei Nomaden die Route. Territoriale Dinos sagen unter „Dein Revier“, wen sie in welchem Gebiet dulden. Was sich je Season ändert, steht unter „Jahreszeiten“.
