## Estimate review (v0.5): amendment A8, Clockwork Crypt

The approved Crypt (Phase 4) assumed CSS 3D and code-drawn SVG only. A8 adds an entrance, painted layers, more detail and a mandatory visual gate. Hours below are engineering and integration. **They do not include producing the generated painted artwork** (you work on it with ChatGPT, D34), nor real-device testing, which is yours.

### 1. Reconciling the original Phase 4 figure, and the project total

I added the task-slot hours of every phase from this file and compared them with the plan table. All figures are hours.

| Phase | Plan table | Sum of its task slots | Difference |
| --- | --- | --- | --- |
| 1 Foundation | 47 | 0.5 + 2 + 3 + 5.5 + 3 + 1.5 + 2 + 4.5 + 6 + 8 + 6 + 2 + 2.5 + 0.5 = 47 | 0 |
| 2 Whispering Wilds | 53 | 2.5 + 9 + 6 + 4 + 2 + 6 + 5 + 6 + 3.5 + 2 + 4 + 3 = 53 | 0 |
| 3 Midnight Athenaeum | 44.5 | 1.5 + 7 + 5 + 3.5 + 2 + 5.5 + 5 + 6.5 + 3 + 1 + 4.5 = 44.5 | 0 |
| 4 Clockwork Crypt (approved, before A8) | 41.5 | 1.5 + 7 + 5 + 3 + 2 + 5.5 + 5 + 5.5 + 3 + 1 + 3.5 = **42** | **+0.5** |
| 5 Thornveil Conservatory | 44 | 1.5 + 7.5 + 5.5 + 3.5 + 2 + 6 + 5.5 + 5 + 3 + 1.5 + 3.5 = **44.5** | **+0.5** |
| 6 Peculiar Atelier | 45.5 | 1.5 + 7.5 + 5 + 3.5 + 2 + 6.5 + 6 + 4.5 + 3 + 1 + 5 = 45.5 | 0 |
| 7 Hollow Hearth | 45.5 | 1.5 + 7.5 + 5.5 + 5 + 2 + 6 + 5.5 + 4 + 3 + 1 + 4.5 = 45.5 | 0 |
| 8 Integration | 24 | 4 + 4 + 5 + 4 + 1 + 3 + 3 = 24 | 0 |
| **Total** | **345** | **346** | **+1** |

Table total: 47 + 53 + 44.5 + 41.5 + 44 + 45.5 + 45.5 + 24 = 345. Slot total: 47 + 53 + 44.5 + 42 + 44.5 + 45.5 + 45.5 + 24 = 346.

The 0.5 h differences are in Phase 4 and Phase 5 only. The files do not record why. I believe the plan table rows were trimmed in the v0.2 estimate review while the slot rows kept their values, but I can't confirm that. **I treat the task slots as authoritative**, because they are the work items, so the original total was 346 h, not 345 h. Phase 5's slots and plan row are not edited; only the arithmetic in the summary table below uses its slot sum.

### 2. Phase 4 with A8

| Group | Slots | Hours |
| --- | --- | --- |
| Three.js install and gates | 4.0 | 4 |
| Art brief, manifest, composite script | 4.2a | 3 |
| SVG placeholders and gothic overlays | 4.2b | 8 |
| Painted-layer intake and integration | 4.2c | 8 |
| Still-render harness | 4.5s | 1.5 |
| Pocket watch | 4.5b | 9 |
| Gear mechanism and portal geometry | 4.5c | 6 |
| Entrance engine and progress flag | 4.5a | 7 |
| Choreography | 4.5d | 6 |
| Entrance tests and measurement | 4.5e | 5 |
| World reveal and songbirds | 4.5f | 6 |
| Hub environment motion (gears, pendulum, platforms, steam, fog, waterfall, numerals) | 4.3 | 8.5 |
| Registration and hotspots | 4.1 | 1.5 |
| Tick-Tock | 4.4 | 3 |
| CSS transition (repeat entry and fallback) | 4.5 | 2 |
| The three activities | 4.6, 4.7, 4.8 | 16 |
| Finale, audio | 4.9, 4.10 | 4 |
| Hub tests and performance | 4.11 | 3.5 |
| Close-out | 4.12 | 1 |
| **Phase 4 total** | | **103** |

Sum check: 4 + 3 + 8 + 8 + 1.5 + 9 + 6 + 7 + 6 + 5 + 6 + 8.5 + 1.5 + 3 + 2 + 16 + 4 + 3.5 + 1 = 103.

Changes since the first A8 draft (98.5 h): +1 h for the `entranceSeen` migration and its tests (4.5a, now 7 h); +1.5 h for the still-render harness (new slot 4.5s) that the visual gate needs; +1 h for the composite contact-sheet script (4.2a, now 3 h); +1 h for intake and revision of your generated layers (4.2c, now 8 h). 98.5 + 1 + 1.5 + 1 + 1 = 103.

Increase over the approved Phase 4: 103 − 42 = **+61 h** (slot basis) or 103 − 41.5 = +61.5 h (plan-table basis).

### 3. Project total

| Phase | Hours (slot basis) |
| --- | --- |
| 1 Foundation | 47 |
| 2 Whispering Wilds | 53 |
| 3 Midnight Athenaeum | 44.5 |
| 4 Clockwork Crypt (A8) | 103 |
| 5 Thornveil Conservatory | 44.5 |
| 6 Peculiar Atelier | 45.5 |
| 7 Hollow Hearth | 45.5 |
| 8 Integration and verification | 24 |
| **Total** | **407** |

47 + 53 = 100; 100 + 44.5 = 144.5; 144.5 + 103 = 247.5; 247.5 + 44.5 = 292; 292 + 45.5 = 337.5; 337.5 + 45.5 = 383; 383 + 24 = 407.

Reconciliation to the earlier figures: original slot total 346 − 42 + 103 = 407. Original plan-table total 345 − 41.5 + 103 = 406.5, which is 0.5 lower only because the Phase 5 plan row says 44 while its slots sum to 44.5. The previous A8 draft said 402 h; the difference of 5 h is 4.5 h of A8 additions (103 − 98.5) plus 0.5 h of the Phase 5 slot correction.

### 4. Range, and if the spike fails

I put the Phase 4 total at 90 to 120 h. The widest uncertainty is the watch (4.5b), the portal (4.5c) and the number of revision rounds on generated art (4.2c).

**If any gate in 4.0 fails**, the entrance work is dropped, and the dependency is not kept. Slots removed: 4.5s (1.5), 4.5a (7), 4.5b (9), 4.5c (6), 4.5d (6), 4.5e (5) = 34.5 h. The 4 h of 4.0 are already spent. Phase 4 becomes 103 − 34.5 = **68.5 h**, and the project total 407 − 34.5 = **372.5 h**. The approved CSS entrance, the painted layers, the gothic detail, the songbirds and the reveal still ship.

### 5. Optional cost cuts (not applied)

Drop the Roman numerals and filigree on the watch (about 2 h); two gear rings instead of five (about 2 h); no ghost trail on the hands (about 1 h); four birds instead of six (about 1 h). I'd keep all of them unless the schedule needs it.
