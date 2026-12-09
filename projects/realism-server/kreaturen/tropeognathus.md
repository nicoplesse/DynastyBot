# Tropeognathus

**Ökosysteme:** [Tropisch](../oekosysteme/tropisch.md) (Primary, nur Coastal Bluffs: Dort balzt und nistet er) und der Himmel über dem Ozean (Secondary: Kelp Vale, Abyssal Depths, Stonebed Shoal)
**Rolle:** Flieger über dem Meer, Fischjäger
**Beute:** Fisch an der Meeresoberfläche
**Gefahr:** [Tylosaurus](../README.md#wasser-kreaturen) an der Wasseroberfläche, vor allem für die Jungen (Vorschlag)
**Lebt wie:** ein Albatros
**Größenklasse:** Mesofauna
**Ernährung:** Piscivore
**Gebietsart:** Sedentary
**Prey:** Flighty
**Schedule:** Cathemeral

## Werte: so soll er sich anfühlen

- **Fliegen kostet fast nichts:** Fliegen verbraucht kaum Ausdauer. Beim Gleiten soll die Ausdauer sogar zurückkommen, wie beim Albatros, der stundenlang segelt, ohne mit den Flügeln zu schlagen.
- **Wendig, aber nicht schnell:** In der Luft ist er extrem beweglich, aber langsamer als die anderen Flieger.
- **An Land fehl am Platz:** langsam und schwerfällig, die Ausdauer erholt sich kaum. Landen soll sich falsch anfühlen.

## So funktionierst du am besten

- **Dein Zuhause ist der Himmel über dem Ozean.** Du segelst über Kelp Vale, Abyssal Depths und Stonebed Shoal und holst dir Fisch von der Oberfläche. An Land gehst du nirgends, außer in Coastal Bluffs.
- **Balz auf dem nördlichen Turm.** Auf dem nördlichen Felsturm von Coastal Bluffs werbt ihr umeinander. Albatrosse balzen mit langen Tänzen: Schnabelklappern, Verbeugen, Flügel spreizen.
- **Nest auf dem östlichen Turm.** Gebrütet wird auf dem östlichen Felsturm. Dafür kommst du an Land, sonst nicht.
- **Die ersten Flüge sind gefährlich.** Wer als Junges vor den Coastal Bluffs ins Wasser fällt, ist Beute des Tylosaurus. Vor Hawaii warten Tigerhaie jeden Sommer genau so auf die jungen Albatrosse.
- **Ein Paar, oft fürs Leben (Vorschlag).** Albatrosse bleiben ihrem Partner meist ein Leben lang treu und finden sich jedes Jahr am selben Nistplatz wieder.

## Werte umsetzen

Die Namen kommen aus den [Server-Stats](../server-stats.md). Für den Tropeognathus gibt es noch keine Liste mit Standardwerten. Die Namen stammen deshalb vom Thalassodromeus, dem nächsten Verwandten mit vollständiger Liste. Die Zahlen sind Vorschläge relativ zum Standardwert des Trope, der erst aus Alderons CSV-Dateien geholt werden muss.

| Gefühl | Stellschraube | Vorschlag |
|---|---|---|
| **Fliegen kostet fast nichts** | `Core.StaminaFlyCostMultiplier`, `Core.StaminaFastFlyCostMultiplier` | Standard × 0,25 |
| | `StaminaFlyCostPerSecond`, `StaminaSlowFlyCostPerSecond`, `StaminaHoveringCostPerSecond` | niedrig, Schweben bleibt am teuersten |
| **Beim Gleiten kommt Ausdauer zurück** | `StaminaGlidingCostPerSecond`, `StaminaSlowGlidingCostPerSecond`, `StaminaFastGlidingCostPerSecond` | 0 |
| | `Multiplier.StaminaRecovery.Gliding`, `.SlowGliding`, `.FastGliding` | 1,5 bis 2 |
| **Langsamer in der Luft** | `Multiplier.MovementSpeedMultiplier.Flying`, `.FastFlying`, `.SlowFlying`, `.Gliding`, `.FastGliding`, `.SlowGliding` | 0,85 |
| **Wendig in der Luft** | `Core.TurnRadiusMultiplier` | niedriger. Ob er in der Luft gilt, muss getestet werden |
| **An Land langsam** | `Multiplier.MovementSpeedMultiplier.Walking`, `.Trotting`, `.Sprinting` | 0,6 |
| | `Core.GroundAccelerationMultiplier`, `Core.GroundPreciseAccelerationMultiplier` | 0,5 |
| | `StaminaSprintCostPerSecond` | Standard × 2 |
| **An Land keine Erholung** | `Multiplier.StaminaRecovery.Standing`, `.Walking`, `.Trotting` | 0,3 |
| | `Multiplier.StaminaRecovery.Resting`, `.Sleeping` | bleiben, damit Brüten am Nest geht |
| **An Land verwundbar** | `Multiplier.IncomingDamage.Standing`, `.Walking`, `.Trotting` | 1,2 |

**Nicht anfassen:** `Core.JumpForceMultiplier`. Er braucht den Sprung zum Abheben. Wird er zu schwach, kommt der Trope nicht mehr vom Boden weg.

### Falls Ausdauer im Gleiten nicht zurückkommt

Es ist unklar, ob das Spiel im Flug überhaupt Ausdauer zurückgibt. Der Multiplikator für das Gleiten existiert, steht bei allen Fliegern aber auf 1 und ist nirgends beschrieben. Erst auf dem Testserver prüfen. Wenn es nicht geht, gibt es drei Tricks:

1. **Negative Kosten:** `StaminaGlidingCostPerSecond` auf einen kleinen negativen Wert (etwa -0,3). Damit würde Gleiten Ausdauer auffüllen. Ob das Spiel negative Werte annimmt, ist ungetestet.
2. **Gleiten gratis, viel Ausdauer:** Gleiten kostet 0, dazu deutlich mehr `Core.MaxStamina`. Dann kommt zwar nichts zurück, aber der Vorrat reicht für sehr lange Flüge.
3. **Fähigkeiten nutzen:** Der Thalassodromeus hat „Broad Wingspan“ (Gleiten kostet nur noch ein Fünftel, `BroadWingspanGlidingStaminaMultiplier`) und „Rest Stop“ (schnelle Erholung nach einer Pause). Hat der Trope dieselben Fähigkeiten, lassen sich ihre Werte verstärken.

## Hintergrund

Tropeognathus lebte vor etwa 112 Millionen Jahren an der Küste des heutigen Brasiliens. Mit über acht Metern Spannweite war er einer der größten Flugsaurier seiner Zeit. Mit den Kämmen auf Ober- und Unterkiefer und den langen, bezahnten Kiefern fing er wohl Fische.

Der Albatros ist das Vorbild für das Leben auf dem Meer. Mit dem dynamischen Segelflug nutzt er den Wind über den Wellen und fliegt Tausende Kilometer, fast ohne mit den Flügeln zu schlagen. An Land kommt er nur zum Brüten, und dort wirkt er unbeholfen. Gefährlich wird es für die Jungen bei der ersten Landung auf dem Meer: Vor Hawaii warten Tigerhaie jedes Jahr auf die jungen Albatrosse.
