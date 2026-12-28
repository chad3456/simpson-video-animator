# Floor plan measurements

Meters. Origin (0,0) = bottom-left of the 41'0" x 30'10" bounding box, +x east (right), +y north (up).

**Only two numbers are printed on the drawing** (41'0" = 12.497 m and 30'10" = 9.398 m). Every value marked *est.* below is scaled from the image at ~1.94 cm/px, so read it as +/-2 cm. Heights are not on a 2D plan at all and are marked *assumed*.

## Walls (centerlines)

| ID | Wall | Start (x, y) | End (x, y) | Thickness | Length | Source |
|---|---|---|---|---|---|---|
| W01 | North exterior | (0.112, 9.263) | (12.390, 9.263) | 0.271 | 12.278 | est. |
| W02 | West exterior | (0.112, 9.263) | (0.112, 2.543) | 0.223 | 6.720 | est. |
| W03 | East exterior | (12.390, 9.263) | (12.390, 0.116) | 0.213 | 9.147 | est. |
| W04 | South exterior (main) | (0.112, 2.543) | (10.333, 2.543) | 0.213 | 10.221 | est. |
| W05 | Laundry west exterior | (10.333, 2.543) | (10.333, 0.116) | 0.252 | 2.427 | est. |
| W06 | Laundry south exterior | (10.333, 0.116) | (12.390, 0.116) | 0.232 | 2.057 | est. |
| W07 | Dining / laundry | (10.333, 2.591) | (12.390, 2.591) | 0.116 | 2.057 | est. |
| I01 | Bathrooms / living | (3.900, 7.271) | (8.577, 7.271) | 0.116 | 4.677 | est. |
| I02 | West partition (bed L, bath L / living, kitchen) | (3.900, 9.263) | (3.900, 2.543) | 0.116 | 6.720 | est. |
| I03 | Bath / bath divider | (6.258, 9.263) | (6.258, 7.271) | 0.136 | 1.992 | est. |
| I04 | East partition (bath R, living / bed R) | (8.577, 9.263) | (8.577, 5.482) | 0.116 | 3.781 | est. |
| I05 | Bedroom L / kitchen | (0.112, 5.482) | (3.900, 5.482) | 0.097 | 3.788 | est. |
| I06 | Bedroom R / dining | (8.577, 5.482) | (12.390, 5.482) | 0.097 | 3.813 | est. |
| I07 | Closet end, bedroom L | (2.891, 5.995) | (2.891, 5.482) | 0.116 | 0.513 | est. (free end at start) |
| I08 | Closet end W, bedroom R | (9.605, 5.995) | (9.605, 5.482) | 0.116 | 0.513 | est. (free end at start) |
| I09 | Closet end E, bedroom R | (12.215, 6.014) | (12.215, 5.482) | 0.136 | 0.532 | est. (free end at start) |

## Openings

Span = clear opening along the wall (x for east-west walls, y for north-south walls).

| ID | Type | Where | Wall | Span from | Span to | Width | Sill | Head | Hinge / swing | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| N1 | window | Bedroom L | W01 | x=1.436 | x=2.639 | 1.203 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| N2 | window | Bath L | W01 | x=5.550 | x=6.151 | 0.601 est. | 1.40 *assumed* | 2.10 *assumed* | - | est. |
| N3 | window | Bath R | W01 | x=6.365 | x=6.966 | 0.601 est. | 1.40 *assumed* | 2.10 *assumed* | - | est. |
| N4 | window | Bedroom R | W01 | x=9.858 | x=11.041 | 1.183 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| W1 | window | Bedroom L | W02 | y=6.749 | y=7.948 | 1.199 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| W2 | window | Kitchen | W02 | y=3.577 | y=4.506 | 0.929 est. | 1.05 *assumed* | 2.10 *assumed* | - | est. |
| E1 | window | Bedroom R | W03 | y=6.749 | y=7.948 | 1.199 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| E2 | window | Dining | W03 | y=3.442 | y=4.660 | 1.218 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| E3 | window | Laundry | W03 | y=0.870 | y=1.798 | 0.928 est. | 1.05 *assumed* | 2.10 *assumed* | - | est. |
| S1 | window | Kitchen | W04 | x=1.611 | x=2.484 | 0.873 est. | 1.05 *assumed* | 2.10 *assumed* | - | est. |
| S2 | window | Living | W04 | x=4.269 | x=4.871 | 0.602 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| S3 | window | Living | W04 | x=7.626 | x=8.228 | 0.602 est. | 0.90 *assumed* | 2.10 *assumed* | - | est. |
| D1 | sliding door | Living -> Porch | W04 | x=8.538 | x=10.168 | 1.630 est. | - | 2.10 *assumed* | 2 panels | est. |
| D2 | door | Bedroom L -> Bath L | I02 | y=8.431 | y=9.127 | 0.696 est. | - | 2.10 *assumed* | N / into E | est. |
| D3 | door | Living -> Bedroom L | I02 | y=5.589 | y=6.478 | 0.889 est. | - | 2.10 *assumed* | S / into W | est. |
| O1 | opening | Kitchen <-> Living | I02 | y=3.423 | y=4.660 | 1.237 est. | - | 2.10 *assumed* | - | est. |
| D4 | door | Bedroom R -> Bath R | I04 | y=8.412 | y=9.127 | 0.715 est. | - | 2.10 *assumed* | N / into W | est. |
| D5 | door | Living -> Bedroom R | I04 | y=5.589 | y=6.478 | 0.889 est. | - | 2.10 *assumed* | S / into E | est. |
| D6 | door | Dining -> Laundry | W07 | x=10.517 | x=11.352 | 0.835 est. | - | 2.10 *assumed* | W / into S | est. |
| D7 | door | Porch -> Laundry | W05 | y=0.638 | y=1.528 | 0.890 est. | - | 2.10 *assumed* | S / into E | est. |

## Porch (thin lines only, low confidence)

- **deck**: x0=8.092, x1=10.207, y0=0.309, y1=2.437, src=scaled
- **step_band_west**: x0=7.762, x1=8.092, y0=0.0, y1=2.437, src=scaled
- **step_band_south**: x0=7.762, x1=10.207, y0=0.0, y1=0.309, src=scaled
- **inner_line**: x=8.364, y=0.619, src=scaled, note=unclear: second step or railing line

## Heights (all assumed)

- ceiling: 2.70 m
- door_head: 2.10 m
- window_head: 2.10 m
- window_sill: 0.90 m
- sill_kitchen: 1.05 m
- sill_bath: 1.40 m
- floor_slab: 0.00 m
