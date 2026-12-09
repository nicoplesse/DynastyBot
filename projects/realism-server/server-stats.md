# Server-Stats: Was ein Serverbesitzer einstellen kann

Alle Stellschrauben, die ein Path-of-Titans-Community-Server bietet, und wofür wir sie bei den Kreaturen und den Jahreszeiten brauchen. Stand: Dezember 2026, zusammengetragen aus dem offiziellen Server-Wiki von Alderon und den Anleitungen der Hoster (Quellen unten).

## Das Wichtigste vorweg

- **Zwei Werkzeuge.** Globale Einstellungen in der `Game.ini` gelten für den ganzen Server. **CurveOverrides** ändern die Werte einer Art, getrennt nach den fünf Wachstumsstufen.
- **Fast alles braucht einen Neustart.** Live gehen nur Admin-Befehle: Wetter, Uhrzeit, Wasserqualität einzelner Gewässer, Wegsteine, Kadaver und Kleintiere.
- **Werte gelten pro Art, nie pro Gebiet.** Ein Rex hat im Wald dieselben Werte wie in der Wüste. Das einzige Werkzeug pro Gebiet ist die Wasserqualität (`/WaterQuality`).
- **Es gibt keine Temperatur.** Hitze und Kälte gibt es im Spiel nicht, für Schnee ist keine Wirkung dokumentiert. Kälte und Hitze bauen wir über Hunger, Durst, Ausdauer und Erholung nach.
- **Kein Treffer-Ort.** Es gibt keine Werte für Treffer von vorne, hinten oder an bestimmten Körperteilen. „Es zählt, wo man trifft“ geht über Werte nicht.
- **Jahreszeiten = drei Fassungen der Game.ini**, die beim Neustart getauscht werden. Live kommen Wetter und Wasserqualität dazu.

## So funktioniert es

- **Datei:** `PathOfTitans/Saved/Config/LinuxServer/Game.ini` (auf Windows `WindowsServer`). Server stoppen, bearbeiten, neu starten.
- **Abschnitt:** fast alles unter `[/Script/PathOfTitans.IGameSession]`. Uhrzeit und Tageslänge stehen bei einigen Hostern unter `[/Script/PathOfTitans.IGameMode]`.
- **CurveOverrides** stehen im selben Abschnitt, entweder in der `Game.ini` oder in einer eigenen `CurveOverrides.ini`. Gibt es eine Zeile doppelt, gewinnt die `CurveOverrides.ini`.
- **Eine Zeile pro Wert:**

  ```ini
  CurveOverrides=(CurveName="Tyrannosaurus.Core.MaxHealth",Values=(200,300,400,600,850))
  ```

  Die fünf Zahlen sind Schlüpfling, Jungtier, Heranwachsend, Subadult und Adult. Dazwischen wird gleitend gerechnet. `Global.*`-Werte und Kleintiere haben nur eine Zahl.
- **Namen müssen exakt stimmen.** Die Namen der Angriffe stehen in den CSV-Dateien von Alderon. NexLink hat für jede Art eine Seite mit allen Namen und Standardwerten.
- **Grenzen:** Man kann vorhandene Werte ändern, aber keine neuen Effekte hinzufügen. Ein Biss ohne Blutung blutet auch per Override nicht. Mod-Kreaturen haben eigene Namen (etwa `TGBSalamander.` beim Riesensalamander) und lassen sich nur ändern, wenn die Mod ihre Werte offenlegt.

## Globale Einstellungen (Game.ini)

### Tag und Nacht

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `ServerDayLength` | Minuten (Wiki-Beispiel 60) | Länge des Tages |
| `ServerNightLength` | Minuten (Wiki-Beispiel 30) | Länge der Nacht |
| `bServerDynamicTimeOfDay` | 1 / 0 | Uhr läuft oder steht |
| `ServerStartingTime` | 0–2400 (1350) | Uhrzeit beim Start, 1800 = 18 Uhr |

Die echten Standardwerte für Tag und Nacht nennt keine Quelle sicher. Das Wiki zeigt 60 und 30 Minuten, ein Hoster 240 und 240.

### Wetter

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `bOverrideWeather` | false | true: Das Wetter folgt den `WeatherEvents`-Zeilen |
| `bRandomizeOverrideWeather` | true | false: Die Zeilen laufen der Reihe nach ab statt zufällig |
| `WeatherEvents` | eine Zeile pro Abschnitt | `WeatherEvents=(WeatherType=Rain,MinTime=10,MaxTime=30)`, Dauer in Minuten |
| `WeatherLengthVariation` | (X=10,Y=20) | Dauer eines Wetters in Minuten, nur ohne Override |
| `WeatherBlendVariation` | (X=1,Y=2) | Übergang zwischen zwei Wettern in Minuten |
| `WaterRainRegenerationIncrement` | 20.0 | So viel schneller füllen sich die Gewässer bei Regen |

**Wetterarten:** `ClearSky`, `Cloudy`, `Overcast`, `Fog`, `Rain`, `Storm`, `Snow`. Gewichte gibt es nicht. Ein Wetter wird häufiger, wenn es öfter oder länger in der Liste steht. Das Wetter gilt für die ganze Karte. Dokumentiert ist nur eine Wirkung: Regen füllt die Gewässer schneller auf. Eine Wirkung auf die Kreaturen nennt keine Quelle.

### Wasser

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `bServerWaterQualitySystem` | true | Gewässer werden leer getrunken und schmutzig |
| `bOverrideWaterRegeneration` | false | true: Die Werte darunter gelten |
| `bEnableWaterRegeneration` | true | false: Wasser kommt nur noch über Wasser-Quests zurück |
| `WaterRegenerationRate` | 60 | Sekunden zwischen zwei Auffüll-Schritten |
| `WaterRegenerationValue` | 10 | So viel kommt pro Schritt zurück, je nach Größe des Gewässers |
| `WaterRegenerationRateMultiplierUpdate` | 180 | nicht dokumentiert |
| `bEnableWaterRestoreQuests` | true | Quests, die Wasser reinigen |

### Nahrung, Kadaver, Fische, Kleintiere

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `ServerDeadBodyTime` | 0 | Sekunden, bis ein Kadaver verschwindet, 0 = nie |
| `bServerHungerThirstInCaves` | false | Hunger und Durst in den Heimhöhlen |
| `bServerFish` | true | Fische |
| `bServerCritters` | true | Kleintiere (Beute für kleine Jäger) |
| `bCritterBurrows` | true | Baue der Kleintiere |
| `ServerMaxCritters` | 100 | Höchstzahl Kleintiere |
| `ServerCritterDensityMultiplier` | 0.75 | Dichte der Kleintiere |
| `AllowedCritters` / `DisallowedCritters` | Liste | Welche Kleintiere es gibt |

**Nicht einstellbar:** Hunger und Durst für alle auf einmal, Nachwachsen von Pflanzen, Verfall von Pflanzenfutter. Hunger und Durst gehen nur pro Art über die CurveOverrides.

### Wachstum und Tod

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `bServerGrowth` | true | false: Alle starten als Adult |
| `GlobalPassiveGrowthPerMinute` | 0 | Zusätzliches Wachstum für alle (0.005 ≈ 200 Minuten bis Adult) |
| `QuestGrowthMultiplier` | 1 | Wachstum aus Quests, 0 = keins |
| `QuestMarksMultiplier` | 1 | Marks aus Quests |
| `MinGrowthAfterDeath` | 0.5 | Unter diesen Stand fällt man beim Tod nicht |
| `bLoseGrowthPastGrowthStages` | true | Beim Tod auch unter eine Wachstumsstufe fallen |
| `CombatDeathGrowthPenaltyPercent` | 10 | Wachstumsverlust beim Tod im Kampf |
| `FallDeathGrowthPenaltyPercent` | 2 | Wachstumsverlust beim Sturz |
| `SurvivalDeathGrowthPenaltyPercent` | 5 | Wachstumsverlust durch Hunger, Durst, Ertrinken |
| `CombatDeathMarksPenaltyPercent` | 25 | Marks-Verlust im Kampf (dazu Fall 5, Survival 10) |
| `bPermaDeath` | false | Charakter weg beim Tod. Laut NexLink unfertig, kann Spielstände beschädigen |
| `bServerHatchlingCaves` / `HatchlingCaveExitGrowth` | true / 0.25 | Schlüpflingshöhle und Wachstum beim Verlassen |
| `bServerAllowChangeSubspecies` / `ChangeSubspeciesGrowthPenaltyPercent` | true / 25 | Unterart wechseln und Wachstumsverlust dafür |
| `bServerWellRestedBuff` | true | Bonus „Ausgeruht“ |
| `bLoseQuestsOnDeath` | true | Quests beim Tod verlieren |

Dazu viele Quest-Schalter (Wasser-, Wegstein-, Liefer-, Gruppen-, Erkundungs-, Jagd- und Trophäen-Quests, Abklingzeiten, Quests pro POI).

### Nisten

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `bServerNesting` | true | Nisten an oder aus |
| `MinNestingGrowth` | 0.75 | Ab diesem Wachstum darf man nisten |
| `NestBabySlotGenerationTime` | 300 | Sekunden für einen neuen Platz im Nest |
| `MaxNestRespawnGrowth` / `MaxNestFreeRespawnGrowth` | 0.5 / 0.25 | Bis zu diesem Wachstum am Nest der Eltern wieder einsteigen |
| `MaxAdoptionGrowth` / `MaxDependentChildGrowth` / `MaxEatFromNestGrowth` | 0.5 | Grenzen für Adoption, abhängige Junge und Fressen am Nest |
| `bServerSameSpeciesAdoptionRestriction` | false | true: nur dieselbe Art adoptieren, sonst gleiche Ernährung |
| `bFemaleOnlyNestBuilding` | false | Nur Weibchen bauen Nester |
| `NestResourceMultiplier` | 1.0 | Material fürs Nest, 0 = sofort fertig |
| `FamilyBuffRange` | 5000 | Reichweite des Familienbonus, 0 = aus |
| `MaxNestImmunityBuffGrowth` | 0.25 | Schutz nach dem Schlüpfen, 0 = aus |
| `bNestsInvulnerable` | false | Nester unzerstörbar |
| `bMoveableNests` / `MoveableNestCooldown` | true / 86400 | Nest umziehen und Wartezeit |
| `MinimumNestDistanceFromHomeRock` | 5000 | Abstand zum Heimstein |
| `NestInactiveDespawnTimeSolo` / `NestDisrepairDespawnTime` | 120 / 7200 | Wann verlassene oder kaputte Nester verschwinden |

### Gruppen und Arten

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `MaxGroupSize` | 10 | Plätze pro Gruppe |
| `GroupSlotSizeOverrides` | pro Art | `GroupSlotSizeOverrides=(DinoAssetID="Allosaurus",GroupSize=5)`: so viele Plätze belegt die Art |
| `bServerRestrictCarnivoreGrouping` / `bServerRestrictHerbivoreGrouping` | false | Gruppen nur innerhalb der eigenen Art |
| `bDisableGrouping` | false | Gruppen ganz aus |
| `MaxGroupLeaderCommunicationDistance` | 50000 | Bis zu dieser Entfernung sieht man die Gruppe |
| `AllowedCharacters` / `DisallowedCharacters` | Liste | Spielbare Arten, eine Zeile pro Art |
| `MaxCharactersPerSpecies` / `MaxCharactersPerPlayer` | 1 / 30 | Charaktere pro Art und Spieler |
| `bAllowFriendlyCarry`, `bServerAllowGrapple` | true / false | Freunde tragen, Packen |

Eine Obergrenze pro Art auf dem ganzen Server (etwa höchstens drei Rex) gibt es nicht.

### Kampf, Karte und Sonstiges

| Einstellung | Wert | Bedeutung |
|---|---|---|
| `bServerFallDamage` | true | Sturzschaden |
| `bEnableTrampleDamage` | true | Trampelschaden der Großen |
| `bServerCombatTimerAppliesToGroup` | true | Kampf-Timer gilt für die ganze Gruppe |
| `ServerLogoutTime` | 60 | Sekunden bis zum sicheren Ausloggen |
| `bServerAntiRevengeKill` / `RevengeKillDistance` | true / 100000 | Schutz vor Rache-Kills |
| `ServerRespawnTime` | 45 | Minuten am Leben, bevor `/respawn` geht |
| `bServerAllowMap` / `bServerAllowMinimap` / `bServerAllow3DMapMarkers` | true | Karte, Minikarte, Markierungen |
| `bServerWaystones` / `OverrideWaystoneCooldown` | true / -1 | Wegsteine und ihre Wartezeit |
| `bServerHomeCaves` / `bServerHomecaveCampingDebuff` | true | Heimhöhlen und Malus fürs Campen davor |
| `bServerNameTags` | false | Namen über den Köpfen |
| `ServerFootprintLifetime` | 60 | Sekunden, die Fußspuren bleiben, 0 = keine |
| `bServerAutoRestart` / `ScheduledRestartTimes` | | Geplante Neustarts |

## Kreaturen-Werte (CurveOverrides)

### Grundwerte: `<Art>.Core.<Wert>`

Standardwerte am Beispiel Tyrannosaurus, von Schlüpfling bis Adult. Eine Zahl heißt: gleich in allen Stufen.

| Wert | Bedeutung | Rex-Standard |
|---|---|---|
| **Leben und Kampf** | | |
| `MaxHealth` | Lebenspunkte | 200 → 850 |
| `CombatWeight` | Kampfgewicht: Schwere nehmen viel weniger Schaden | 500 → 5500 |
| `Armor` | zusätzliche Schadensminderung | 1.1 |
| `HealthRecoveryRate` | Heilung pro Sekunde außerhalb des Kampfes | 2.5 → 1.9 |
| `LimpHealthThreshold` | Unter diesem Lebensanteil bricht ein Sturz das Bein | 0.5 → 0.3 |
| `KnockbackMultiplier` | Rückstoß, den man austeilt | 1 |
| `KnockbackTractionMultiplier` | Rückstoß, den man einsteckt | 1 |
| `KnockbackToDelatchThreshold` / `...ToDecarryThreshold` / `...ToCancelAttackThreshold` | Ab diesem Rückstoß lässt man los, wird abgeworfen oder der Angriff bricht ab | 100 |
| `SpikeDamageMultiplier` | Stachelschaden beim Angreifer (Kentrosaurus, Amargasaurus) | 1 |
| `BuffDurationMultiplier` | Dauer von Buffs | 1 |
| `StaminaCostMultiplier` | Ausdauerkosten der Angriffe | 1 |
| **Ausdauer und Bewegung** | | |
| `MaxStamina` | Ausdauer | 100 |
| `StaminaRecoveryRate` | Erholung pro Sekunde | 1.9 → 0.6 |
| `MovementSpeedMultiplier` | Tempo in allen Gangarten | 1 |
| `TrottingSpeedMultiplier` | Tempo im Trab | 1 |
| `SprintingSpeedMultiplier` | Tempo im Sprint | 1 → 1.3 → 1 |
| `GroundAccelerationMultiplier` | Antritt | 1 |
| `GroundPreciseAccelerationMultiplier` | Antritt bei feinen Bewegungen | 1.5 |
| `TurnRadiusMultiplier` | Wenderadius in der Bewegung | 2 → 1 |
| `TurnInPlaceRadiusMultiplier` | Drehen auf der Stelle | 1 |
| `JumpForceMultiplier` | Sprungkraft | 1 → 0 |
| `StaminaSprintCostMultiplier` / `StaminaJumpCostMultiplier` | Ausdauer für Sprint und Sprung | 1 |
| `StaminaFastSwimCostMultiplier` / `StaminaFastDiveCostMultiplier` | Ausdauer für schnelles Schwimmen und Tauchen | 1 |
| `StaminaFlyCostMultiplier` / `StaminaFastFlyCostMultiplier` | Ausdauer fürs Fliegen | 1 |
| `CarryCapacity` / `FriendlyCarryCapacity` | Was man tragen kann | 0 → 2700 / 150 → 1650 |
| **Wasser und Luft** | | |
| `SwimmingAccelerationMultiplier` | Antritt im Wasser | 1 |
| `MaxOxygen` | Luft unter Wasser | 100 |
| `OxygenDepletionRate` | Luftverbrauch beim Tauchen | 2 (Tylosaurus 0.15) |
| `OxygenRecoveryRate` | Luft holen an der Oberfläche | 5 |
| `OxygenDamage` | Schaden beim Ertrinken (% Leben pro Sekunde) | 6 |
| `ThirstReplenishRate` | Trinken beim Schwimmen (Wassertiere) | fehlt beim Rex, Tylosaurus 3 |
| **Hunger und Durst** | | |
| `MaxHunger` / `MaxThirst` | Magen und Wasservorrat | 50 → 1000 |
| `HungerDepletionRate` / `ThirstDepletionRate` | Verbrauch pro Sekunde | 0.033 → 0.37 |
| `FoodConsumptionRate` / `WaterConsumptionRate` | So schnell frisst und trinkt man | 20 → 120 |
| `HungerDamage` / `ThirstDamage` | Schaden beim Verhungern und Verdursten (% Leben pro Sekunde) | 0.2 |
| `BodyFoodAmount` | Futter im eigenen Kadaver | 10 → 1000 |
| **Verletzungen und Gift** | | |
| `FallingLegDamage` / `FallDeathSpeed` | Beinbruch und tödlicher Aufprall beim Sturz | 10 → 50 / 3000 → 2000 |
| `LegHealRate` | Heilung eines Beinbruchs | 1 |
| `BleedingRate` / `BleedingHealRate` | Blutung (bleibt 0) und ihre Heilung | 0 / 0.032 |
| `PoisonRate` / `PoisonHealRate` / `PoisonDamage` | Gift | 0 / 0.016 / 1 |
| `VenomRate` / `VenomHealRate` | Toxin der Giftbisse | 0 / 0.016 |
| `ParalysisRate` / `ParalysisHealRate` | Lähmung | 0 / 0.01 |
| `ToxinRate` / `ToxinHealRate` | weiteres Gift | 0 / 0.01 |
| `MudRate` / `MudHealRate` | Schlamm | 0 |
| **Wachstum** | | |
| `GrowthPerSecond` | Wachstumstempo der Art | 1 |

Dazu `<Art>.BodyFoodDecayPerSecond`: So schnell verrottet der Kadaver dieser Art (Rex 2 → 1). Die Quellen schreiben den Namen mal mit, mal ohne `Multiplier.`, das muss im Spiel geprüft werden.

### Multiplikatoren je Zustand: `<Art>.Multiplier.<Wert>.<Zustand>`

Ein Grundwert wird je nach dem, was die Kreatur gerade tut, verstärkt oder abgeschwächt.

**Zustände:** `Resting` (liegen), `Sleeping` (schlafen), `Standing`, `Walking`, `Trotting`, `Sprinting`, `Crouching`, `CrouchWalking`, `Jumping`, `Swimming`, `TrotSwimming`, `FastSwimming`, `Diving`, `TrotDiving`, `FastDiving`. Bei Fliegern zusätzlich `Flying`, `FastFlying`, `SlowFlying`, `Hovering`, `Gliding`, `FastGliding`, `SlowGliding`, beim Tempo außerdem `Climbing` und `ClimbingUp`.

| Multiplikator | Rex-Standard |
|---|---|
| `HealthRecovery` | liegen 1.15, schlafen 1.5 |
| `StaminaRecovery` | liegen 3, schlafen 5. Bei Fliegern gibt es auch Werte fürs Fliegen und Gleiten (Thalassodromeus: überall 1) |
| `IncomingDamage` | liegen 2, schlafen 4: Wer schläft, nimmt viermal so viel Schaden |
| `HungerDepletionRate` / `ThirstDepletionRate` | überall 1 (Tylosaurus an Land: gehen 4, Trab 8, Sprint 16) |
| `HungerDamage` / `ThirstDamage` | überall 1 |
| `ThirstReplenishRate` | nur Wassertiere: im Wasser 8, an Land 0 |
| `BleedingRate` / `BleedingHealRate` | Heilung: schlafen 3, Sprint 0.5, Sprung 0.25 |
| `PoisonRate` / `PoisonHealRate`, `VenomRate` / `VenomHealRate` | ähnlich wie die Blutung |
| `ParalysisHealRate` / `ToxinHealRate` / `LegHealRate` | liegen 2, schlafen 4 |
| `OxygenDepletion` / `OxygenRecovery` / `OxygenDamage` | beim Tauchen 1 |
| `MovementSpeedMultiplier` | Tempo je Gangart, auch Fliegen, Gleiten, Klettern |

### Angriffe und Fähigkeiten: `<Art>.<Name>`

Jede Fähigkeit hat eigene Werte. Die Namen folgen einem Muster: Schaden (`BiteDamage`, `TailAttackDamage`, `StompDamage`), Abklingzeit (`...Cooldown`), Ausdauerkosten (`...Cost`, `...StaminaCost`), Knochenbruch (`...BoneBreakAmount`), Rückstoß (`...KnockbackForce`), Reichweite und Dauer (`...Radius`, `...Range`, `...Duration`), Gift (`VenomousBiteVenomAmount`) und die Boni passiver Fähigkeiten (`HideLightweightArmor`, `ResilientScalesBleedHeal`, `PowerCoupleHungerDrainMultiplier`).

Ausdauer pro Sekunde: `StaminaTrotCostPerSecond`, `StaminaSprintCostPerSecond`, `StaminaSwimCostPerSecond` (bei NexLink „Swimg“ geschrieben), `StaminaFastSwimCostPerSecond`, `StaminaDiveCostPerSecond`, `StaminaFastDiveCostPerSecond` und `StaminaJumpCost`. Bei Fliegern dazu `StaminaFlyCostPerSecond`, `StaminaFastFlyCostPerSecond`, `StaminaSlowFlyCostPerSecond`, `StaminaHoveringCostPerSecond`, `StaminaGlidingCostPerSecond`, `StaminaFastGlidingCostPerSecond` und `StaminaSlowGlidingCostPerSecond` (Thalassodromeus: Fliegen 0.83, Gleiten 0.4).

Beim Rex sind es über 100 Werte: Biss, Knochenbrecher-Biss, Schwanz, Bone Snap, Charge, Stampfen, Packen, Brüllen, Rampage und alle Passiven. Die vollständigen Listen pro Art stehen bei NexLink.

### Unterarten: `<Art>.Multiplier.<Unterart>.<Wert>`

Auch die Boni der Unterarten sind einstellbar, etwa `Tylosaurus.Multiplier.Nepaeolicus.SwimStaminaCostMultiplier` (0.9) oder `Tylosaurus.Multiplier.Proriger.HealthRecoveryBuff` (0.15). Damit lassen sich Unterarten als Ökotypen nutzen, zum Beispiel Barsboldia aus dem Delta gegen die kleinere Waldform aus dem Twisted Forest. Beim [Megalania](kreaturen/megalania.md) sind die drei Unterarten seine drei Varianten (Vorschlag): `Megalania.Multiplier.StandardSubSpecies.*` für den Wüstendrachen, `BulkySubSpecies` für den Komodo-Drachen, `SpeedySubSpecies` für den Baumdrachen.

### Für den ganzen Server: `Global.*` und `Generic.*`

| Wert | Bedeutung |
|---|---|
| `Global.InCombatDuration` | Dauer des Kampf-Timers in Sekunden (30) |
| `Generic.InCombat.HealthRecovery.Multiplier` | Heilung im Kampf (0.5) |
| `Global.VenomMultiplierMax` | Wie stark Toxin die Ausdauer-Erholung bremst |
| `Global.GroupLeaderBuffSpeedMultiplier` | Tempo-Bonus in der Nähe des Gruppenführers (Beispiel 1.05) |
| `Global.GroupLeaderBuffStaminaRecoveryMultiplier` | Ausdauer-Bonus in der Nähe des Gruppenführers (Beispiel 1.1) |
| `Global.LoginDebuffDuration` / `...SpeedReduction` / `...IncomingDamage` / `...AttackDamage` | Malus nach dem Einloggen: Dauer, Tempo, mehr Schaden einstecken, weniger austeilen |

### Kleintiere: `<Kleintier>.Core.<Wert>`

`CombatSetting` (0 flieht, 1 kämpft, 2 kämpft je nach Kampfgewicht, 3 neutral), `FearedCombatWeight`, `IgnoredCombatWeight`, `HitsToKill`, `BodyFoodAmount`, `WalkSpeed`, `RunSpeed`, `Scale`, `GrowthBias`. Damit wird Kleintierjagd für Alioramus, Deinonychus oder Concavenator lohnender oder härter.

## Admin-Befehle: live, ohne Neustart

Im Chat mit `/` oder über RCON ohne `/`. Jeder Befehl braucht das passende Recht in der Admin-Rolle.

| Befehl | Wirkung |
|---|---|
| `/weather <Art>` | Wetter sofort ändern, etwa `/weather rain` |
| `/timeofday <Zeit>` | Uhrzeit setzen: `morning`, `day`, `night` oder eine Zahl, etwa `2000` |
| `/day`, `/night`, `/morning` | Kurzformen |
| `/waterquality <Tag> <0–100>` | Wasserqualität eines Gewässers setzen |
| `/waystonecooldown <Tag> <0–100>`, `/waystonedisable <Tag>`, `/waystoneenable <Tag>` | Wegsteine steuern |
| `/clearbodies` | Alle Kadaver entfernen |
| `/spawncritter <Name> <Anzahl>`, `/clearcritters`, `/freezecritters 0/1` | Kleintiere |
| `/setattr <Spieler> <Wert> <Zahl>`, `/setattrall <Wert> <Zahl>` | Werte einzelner oder aller Spieler direkt setzen |
| `/announce <Text>` | Ansage an alle |
| `/restart <Sekunden>` | Neustart mit Countdown |

RCON wird mit `[SourceRCON]`, `bEnabled=true`, `Password` und `Port` eingeschaltet. Ein Bot oder Skript kann die Befehle dann nach Plan schicken. Eingebaut ist so ein Zeitplan nicht.

## Was es nicht gibt

- **Temperatur** und jede Wirkung von Hitze oder Kälte
- **Werte pro Gebiet:** Wüste, Wald und Vulkan sind für die Werte gleich. Ausnahme: Wasserqualität pro Gewässer
- **Wetter pro Gebiet:** Es regnet überall oder nirgends
- **Werte nach Tageszeit:** „Nachtaktiv“ oder „sonnenscheu“ gehen nicht über Werte
- **Treffer-Ort:** kein Mehrschaden von hinten oder an bestimmten Körperteilen
- **Geruch und Sicht:** keine allgemeinen Werte, nur bei einzelnen Fähigkeiten (etwa die Unterwassersicht des Tylosaurus)
- **Hunger und Durst für alle auf einmal:** nur pro Art
- **Pflanzen:** kein Nachwachsen, keine Futtermenge
- **Neue Effekte:** Ein Angriff bekommt keine Blutung oder kein Gift dazu
- **Obergrenze pro Art auf dem Server**

## Für die Kreaturen

So werden die Eigenschaften aus den Kreaturen-Seiten zu Werten.

| Eigenschaft auf der Seite | Stellschrauben |
|---|---|
| **Robust / nicht robust** | `MaxHealth`, `Armor`, `Multiplier.IncomingDamage`. Vorsicht mit `CombatWeight`: Es verschiebt jedes Duell |
| **Klein / kein Riese** | `CombatWeight`, `MaxHealth`, `BodyFoodAmount`. Beispiel Alioramus: `CombatWeight` 300, 750, 1200, 1500, 1800 statt bis 2400, damit er schwächer bleibt als Achillobator (2800) und Utahraptor (2100) |
| **Kurze, blutige Kämpfe** | Schaden aller Angriffe hoch oder `MaxHealth` runter, `BleedingHealRate` runter, `Generic.InCombat.HealthRecovery.Multiplier` runter |
| **Läufer, Ausdauer, weite Wege** | `MaxStamina`, `StaminaRecoveryRate`, `StaminaTrotCostPerSecond`, `StaminaSprintCostMultiplier`, `TrottingSpeedMultiplier` |
| **Schneller Antritt, keine Ausdauer (Grizzly, Lauerer)** | `SprintingSpeedMultiplier` und `GroundAccelerationMultiplier` hoch, `MaxStamina` runter, `StaminaSprintCostPerSecond` hoch |
| **Schnell und wendig** | `TurnRadiusMultiplier` und `TurnInPlaceRadiusMultiplier` runter, `GroundPreciseAccelerationMultiplier` hoch |
| **Trittsicher im Steilhang** | `FallingLegDamage` runter, `FallDeathSpeed` hoch, `LimpHealthThreshold` runter, `JumpForceMultiplier` |
| **Guter Schwimmer** | `Multiplier.MovementSpeedMultiplier.Swimming` und `.FastSwimming`, `SwimmingAccelerationMultiplier`, `StaminaFastSwimCostMultiplier`, `MaxOxygen`, `OxygenDepletionRate` |
| **Wassertier** (Sarcosuchus, Deinosuchus, Salamander) | `ThirstReplenishRate` und `Multiplier.ThirstReplenishRate.*` (trinkt beim Schwimmen), `OxygenDepletionRate` niedrig, an Land `Multiplier.ThirstDepletionRate.Walking` hoch wie beim Tylosaurus. So muss der Sarco von Tümpel zu Tümpel |
| **Durstig / wenig Durst** | `ThirstDepletionRate`, `MaxThirst`, `WaterConsumptionRate` |
| **Großer Hunger ab Subadult** | `HungerDepletionRate` in Stufe 4 und 5 hoch, `MaxHunger` |
| **Hitzefest** | keine Hitze im Spiel. Ersatz: wenig Durst (`ThirstDepletionRate`) und in der Trockenzeit vom Durst-Aufschlag ausgenommen |
| **Kältefest** | in der Kältezeit vom Aufschlag auf Hunger und Erholung ausgenommen |
| **Winterschlaf** (Anodontosaurus) | in der Kältezeit `Multiplier.HungerDepletionRate.Sleeping` und `.ThirstDepletionRate.Sleeping` fast 0, `Multiplier.HealthRecovery.Sleeping` hoch. Wer schläft, verbraucht kaum etwas. Aber: `Multiplier.IncomingDamage.Sleeping` (Standard 4) macht ihn in der Höhle verwundbar |
| **Wehrhaft, Schwanz als Peitsche** | `TailAttackDamage`, `TailAttackKnockbackForce`, `KnockbackMultiplier`, `SpikeDamageMultiplier` |
| **Wuchtiger Biss, Knochenbrecher** | `BiteDamage`, `...BoneBreakAmount`, `Multiplier.AttackSubSpecies.BoneBreakIncrease` |
| **Schnittwunden, Blutung** (Giganotosaurus) | `BiteBleedAmount`, `ChargedBiteBleedAmount`, `RendingBiteBleedAmount` hoch, beim Opfer `BleedingHealRate` runter. Geht nur bei Bissen, die schon bluten: beim Giga ja (0.25 und 0.5), beim Rex nicht |
| **Großer Magen, lange satt** (Giganotosaurus wie der Löwe, Megalodon wie der Weiße Hai) | `MaxHunger` und `FoodConsumptionRate` hoch, `Multiplier.HungerDepletionRate.Resting` und `.Sleeping` runter. Beim Megalodon die `HungerDepletionRate` selbst, denn ein Hai schwimmt immer |
| **Speckpanzer** (Himalayasaurus wie das Walross) | `Armor` je Stufe hoch (Spiel-Standard fast überall 1.0 bis 1.2, nur Leedsichthys 2.0), dazu `Multiplier.IncomingDamage.Resting` und `.Sleeping` runter. Sonst nimmt er im Schlaf viermal so viel Schaden, und der Panzer ist am Strand weg |
| **Ruht an Land** (Himalayasaurus) | `Multiplier.MovementSpeedMultiplier.Walking` niedrig, `Multiplier.HungerDepletionRate.Walking` und `.ThirstDepletionRate.Walking` hoch wie beim Tylosaurus, `.Resting` niedrig: Liegen ist billig, Robben teuer |
| **Lauerer** | Werte der Fähigkeit `SurpriseAttack...` (Tempo-Bonus, Dauer), dazu der schnelle Antritt oben |
| **Packt und trägt** (Hatzegopteryx) | `CarryCapacity`, Werte der Pack-Fähigkeit (`Clamp...`) |
| **Was er packt, stirbt** (Megalodon) | `ClampStam` 0 (heute 2.5 Ausdauer pro Sekunde beim Festhalten), `BuckingStaminaDrain` 0 (heute 10 je Bocken der Beute, alle 2 Sekunden), `WideGapeCarryCapacityBuff` 0 (Muscle Booster, heute +700 Tragkraft), `CarryCapacity` als Adult 4400. Die Namen stehen so in der Mod, ihre Wirkung ist aus dem Namen geschlossen und muss im Spiel geprüft werden, ebenso `ClampUnlockDuration` (60) |
| **Rudel, Clan, Herde, Einzelgänger** | `GroupSlotSizeOverrides` pro Art und `MaxGroupSize`: Bei 10 Plätzen und 5 pro Torvosaurus passen zwei in eine Gruppe, bei 10 pro Achillobator keiner dazu |
| **Wächst langsam / schnell** | `GrowthPerSecond` |
| **Aas hält lange** | `ServerDeadBodyTime`, `BodyFoodDecayPerSecond` der Beute |
| **Feine Nase, nachtaktiv, sonnenscheu, verwundbar von hinten** | nicht über Werte, bleiben Regeln oder Rollenspiel |

Wie `GroupSlotSizeOverrides` genau zählt, ist nicht dokumentiert. Vor dem Einsatz testen, auch ob Paare zum Nisten dann noch eine Gruppe bilden können.

## Für die Jahreszeiten

Weil Werte und Wetter nur beim Neustart aus der `Game.ini` gelesen werden, wird jede Jahreszeit eine eigene Fassung der Datei: `Game.ini` für Regenzeit, Trockenzeit und Kältezeit. Zum Wechsel tauscht ein Skript beim geplanten Neustart die Datei. Zwischen den Neustarts helfen die Live-Befehle.

| Stellschraube | Regenzeit | Trockenzeit | Kältezeit |
|---|---|---|---|
| **Wetter** (`WeatherEvents`) | viel `Rain`, `Storm`, `Cloudy` | fast nur `ClearSky`, etwas `Cloudy` | `Overcast`, `Fog`, `Snow` |
| **Tag und Nacht** | ausgeglichen | lange Tage | lange Nächte |
| **Wasser** | `WaterRainRegenerationIncrement` hoch, Gewässer schnell voll | `WaterRegenerationValue` runter, `WaterRegenerationRate` hoch: Wasser wird knapp und treibt die Wanderer weiter | normal |
| **Nisten** | `bServerNesting=true`: Brutzeit | `bServerNesting=false` | `bServerNesting=false` |
| **Durst** (pro Art) | normal | `ThirstDepletionRate` etwa +30 %, außer Hitzefesten und Arten mit wenig Durst | normal |
| **Hunger** (pro Art) | normal | `HungerDepletionRate` etwas höher, das Futter ist knapp | `HungerDepletionRate` hoch, außer Kältefesten |
| **Kraft** (pro Art) | normal | normal | `StaminaRecoveryRate` und `HealthRecoveryRate` runter, die Beute ist geschwächt. Das ist die Zeit des Yutyrannus |
| **Winterschlaf** | | | Anodontosaurus schläft fast ohne Verbrauch |
| **Kadaver** | `BodyFoodDecayPerSecond` hoch | normal | `BodyFoodDecayPerSecond` niedrig, Aas hält lange |
| **Kleintiere** | `ServerCritterDensityMultiplier` hoch | normal | niedrig |
| **Live dazu** | `/weather storm` für Gewitter | `/waterquality` senkt einzelne Gewässer, etwa in der Savanne, bis sie fast trocken sind | `/weather snow` für Schneetage |

Die Aufschläge auf Hunger, Durst und Erholung sind viele Zeilen pro Art. Dafür lohnt ein Skript, das die drei Dateien aus einer Tabelle baut: pro Art die Grundwerte, pro Jahreszeit die Aufschläge, mit Ausnahmen für hitzefeste und kältefeste Arten.

**Offen:** Wie lange eine Jahreszeit dauert. Das hängt davon ab, wie oft der Server neu startet. Wasserqualität, Wetter und Uhrzeit lassen sich auch zwischendurch per Bot ändern.

## Zu prüfen auf dem Server

- Echte Standardwerte für `ServerDayLength` und `ServerNightLength`
- Ob Uhrzeit und Tageslänge unter `IGameSession` oder `IGameMode` stehen müssen
- Ob `BodyFoodDecayPerSecond` mit oder ohne `Multiplier.` geschrieben wird
- Wie `GroupSlotSizeOverrides` genau zählt
- Welche Tags `/waterquality` für die Gewässer auf Riparia erwartet
- Ob `Snow` per `/weather` geht oder nur über `WeatherEvents`
- Welche Werte die Mod-Kreaturen (Riesensalamander, Himalayasaurus mit `ArazoaHimalaya.`) offenlegen
- Ob der Himalayasaurus an Land überhaupt kriechen und dort liegen kann
- Mod-Liste: Die Hoster nennen mal `GameUserSettings.ini`, mal `Mods.ini` (Abschnitt `[PathOfTitans.Mods]`, Zeilen `EnabledMods=<Mod-ID>`)

## Quellen

- [Path of Titans Community Server Wiki (Alderon): Server Configurations](https://hosting.pathoftitans.wiki/setup/server-configurations)
- [Community Server Wiki: Stat Changes (CurveOverrides)](https://hosting.pathoftitans.wiki/guide/stat-changes)
- [Community Server Wiki: Chat Commands](https://hosting.pathoftitans.wiki/guide/chat-commands)
- [Community Server Wiki: Critters](https://hosting.pathoftitans.wiki/guide/critters) · [Nesting](https://hosting.pathoftitans.wiki/guide/nesting) · [Source RCON](https://hosting.pathoftitans.wiki/setup/source-rcon)
- [NexLink Core: Curve Overrides](https://nexlinkcore.com/guides/path-of-titans/curve-overrides), [Tyrannosaurus](https://nexlinkcore.com/guides/path-of-titans/curve-overrides/alderons/path-of-titans-tyrannosaurus), [Tylosaurus](https://nexlinkcore.com/guides/path-of-titans/curve-overrides/alderons/path-of-titans-tylosaurus), [Thalassodromeus](https://nexlinkcore.com/guides/path-of-titans/curve-overrides/alderons/path-of-titans-thalassodromeus)
- [NexLink Core: Game.ini](https://nexlinkcore.com/guides/path-of-titans/setup/path-of-titans-how-to-configurate-game-ini) · [Weather Control](https://nexlinkcore.com/guides/path-of-titans/guides/path-of-titans-weather-control)
- [Fragnet: Server Config Options](https://docs.fragnet.net/games/pathoftitans/server-config-options)
- [xGamingServer: Server Config](https://xgamingserver.com/docs/path-of-titans/server-config)
- [Pingperfect: Server Configuration](https://pingperfect.com/knowledgebase/1012/Path-of-Titans--Server-Configuration.html) · [Admin Commands](https://pingperfect.com/knowledgebase/1015/Path-of-Titans--Admin-Commands.html) · [Curve Overrides](https://pingperfect.com/knowledgebase/1124/Path-of-Titans--How-to-change-dino-stats-Curve-overrides.html)
