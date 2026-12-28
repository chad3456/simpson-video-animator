# Pixel check: table vs drawing

`extra` = pixels the table calls solid wall that are not solid in the drawing. `missing` = solid wall in the drawing the table does not cover (for openings: solid fill inside the opening). 1 px anti-aliasing slivers are ignored.

| Element | What | extra px | missing px | Verdict |
|---|---|---|---|---|
| W01 | North exterior | 56 | 0 | edge only (<= 4 cm) |
| W02 | West exterior | 28 | 0 | edge only (<= 4 cm) |
| W03 | East exterior | 0 | 0 | OK |
| W04 | South exterior (main) | 65 | 0 | **CHECK** (> 4 cm) |
| W05 | Laundry west exterior | 49 | 0 | edge only (<= 4 cm) |
| W06 | Laundry south exterior | 0 | 0 | OK |
| W07 | Dining / laundry | 20 | 0 | edge only (<= 4 cm) |
| I01 | Bathrooms / living | 0 | 166 | edge only (<= 4 cm) |
| I02 | West partition (bed L, bath L / living, kitchen) | 60 | 4 | edge only (<= 4 cm) |
| I03 | Bath / bath divider | 0 | 0 | OK |
| I04 | East partition (bath R, living / bed R) | 0 | 6 | edge only (<= 4 cm) |
| I05 | Bedroom L / kitchen | 0 | 0 | OK |
| I06 | Bedroom R / dining | 0 | 4 | edge only (<= 4 cm) |
| I07 | Closet end, bedroom L | 0 | 0 | OK |
| I08 | Closet end W, bedroom R | 0 | 0 | OK |
| I09 | Closet end E, bedroom R | 0 | 0 | OK |
| N1 | window - Bedroom L | 0 | 0 | OK |
| N2 | window - Bath L | 0 | 0 | OK |
| N3 | window - Bath R | 0 | 0 | OK |
| N4 | window - Bedroom R | 0 | 0 | OK |
| W1 | window - Bedroom L | 0 | 0 | OK |
| W2 | window - Kitchen | 0 | 0 | OK |
| E1 | window - Bedroom R | 0 | 0 | OK |
| E2 | window - Dining | 0 | 0 | OK |
| E3 | window - Laundry | 0 | 0 | OK |
| S1 | window - Kitchen | 0 | 0 | OK |
| S2 | window - Living | 0 | 0 | OK |
| S3 | window - Living | 0 | 0 | OK |
| D1 | sliding_door - Living -> Porch | 0 | 0 | OK |
| D2 | door - Bedroom L -> Bath L | 0 | 0 | OK |
| D3 | door - Living -> Bedroom L | 0 | 0 | OK |
| O1 | opening - Kitchen <-> Living | 0 | 0 | OK |
| D4 | door - Bedroom R -> Bath R | 0 | 0 | OK |
| D5 | door - Living -> Bedroom R | 0 | 0 | OK |
| D6 | door - Dining -> Laundry | 0 | 0 | OK |
| D7 | door - Porch -> Laundry | 0 | 0 | OK |

Solid wall pixels in the drawing far from any table wall (missed walls): 0

## Red spots

| x | y | length cm | depth cm | kind |
|---|---|---|---|---|
| 5.33 | 7.21 | 157 | 3.9 | drawing wider than table |
| 10.29 | 2.56 | 29 | 7.8 | table wider than drawing |
| 3.84 | 2.94 | 58 | 3.9 | table wider than drawing |
| -0.02 | 9.28 | 27 | 3.9 | table wider than drawing |
| 11.04 | 9.28 | 27 | 3.9 | table wider than drawing |
| 8.64 | 5.56 | 6 | 3.9 | drawing wider than table |
| 3.96 | 7.21 | 4 | 3.9 | drawing wider than table |

## Confirm before modelling

1. W01 north wall reads 0.27 m thick; the other exterior walls read 0.21-0.25 m. Likely a drawing quirk - confirm your real exterior wall thickness.
2. Laundry walls W05/W06 read 0.23-0.25 m vs 0.21 m on the main south/east walls.
3. Partitions read 0.10 m (I05, I06), 0.12 m (most) and 0.14 m (I03, I09). Probably all one partition type - confirm (e.g. 0.115 m).
4. Bath doors D2/D4 are only ~0.70 m clear vs 0.89 m for the bedroom doors.
5. Corner of sliding door D1 / laundry: the only red spot over 4 cm (8 cm). The slider runs right up to the laundry wall and D6 leaves only ~0.06 m of wall on its west side, so three walls meet with almost no jamb. Confirm on site.
6. Porch is drawn with thin lines only: deck, step band and an inner line at x=8.36 / y=0.62 are guesses. Is that a step, a railing or a planter edge?
7. Only two doors to the outside: the sliding door D1 to the porch and D7 into the laundry. Is there another front door?
8. No heights on the plan: ceiling 2.70, door head 2.10, sills 0.90 / 1.05 / 1.40 m are assumptions.
