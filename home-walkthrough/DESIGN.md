# Luxury renovation: design sheet

Everything below is generated from `layout.py`. To change anything, edit `layout.py` or a generator, then run `python3 build.py --mode final`. Never fix things by hand in Blender.

## Concept
This is a warm gallery home. Polished exotic stone sets the tone, with dark fluted woods and brushed brass and gold. Every room keeps a calm limewash background so that one statement material can carry it. There are two lighting temperatures (2700 K decorative, 3000 K architectural). The living room adds a 1900 K fire, for three in all.

## Shell decisions
- Exterior walls 0.23 m and partitions 0.115 m. The drawing read 0.10–0.27 m, so these are normalised.
- The ceiling is 2.85 m. Doors and window heads are 2.40 m, to give tall, slim proportions.
- The bathroom doors were widened from 0.70 to 0.80 m.
- The porch has a teak deck, one 15 cm step, a bronze-post canopy and stepping stones.
- All frames are bronze. Internal sills are Bianco Carrara. Windows get sheer linen on recessed ceiling tracks, stacked beside the glass and never over it.

## Room by room
| Room | Floor | Walls / feature | Key pieces |
|---|---|---|---|
| Living | Calacatta Viola 1.2 m slabs | Limewash; the south wall is book-matched Calacatta Viola | Oyster bouclé sofa, cognac leather armchair, rust velvet lounge chair, Nero Marquina drum table, fluted smoked-oak console with a linear fire and a 75" screen, walnut sideboard with art, brass ring chandelier |
| Dining | Calacatta Viola | Fluted walnut panelling on the north wall | Built-in emerald velvet banquette, Calacatta Viola table on brass pedestals, cognac leather chairs, linear brass pendant |
| Kitchen | Calacatta Viola | Taj Mahal quartzite worktops, full-height splash and hood | Fluted smoked-oak fronts, brass pulls, integrated fridge, open walnut shelves with brass rails, toe-kick LED |
| Principal suite (L) | Smoked oak planks | Fluted Macassar ebony behind the bed; sand limewash | Dusty-rose velvet channel-tufted bed, Macassar nightstands with Nero Marquina tops, glass globe pendants, fluted walnut wardrobe with LED cove |
| Guest suite (R) | Smoked oak planks | Fluted Macassar ebony; sage limewash | Sage velvet bed and the same suite of pieces |
| Bath L | Verde Alpi 0.6 m tiles | Verde Alpi full height; backlit honey onyx vanity wall | Bianco Carrara carved vessel, fluted walnut floating vanity, backlit round mirror, wall-hung WC with gold flush plate, 1.0 x 0.9 m walk-in shower with frameless glass, gold rain head, lit niche, linear drain |
| Bath R | Nero Marquina 0.6 m tiles | Nero Marquina full height; backlit honey onyx vanity wall | Calacatta Viola vessel on a fluted brass vanity, same fittings |
| Laundry | Terrazzo | Limewash | Sage lacquer cabinetry, terrazzo worktop, under-counter washer and dryer, upper cabinets that stop short of the window |

## Lighting (max 3 colour temperatures per room, audited)
- Living: 3000 K recessed spots (wall-wash on the media wall and art), 2700 K chandelier and floor lamp, 1900 K fire.
- Dining: 2700 K linear pendant, 3000 K spots and banquette toe LED.
- Kitchen: 3000 K only (spots, hood task light, shelf and toe LEDs).
- Bedrooms: 2700 K bedside pendants, 3000 K spots, headboard and wardrobe coves.
- Baths: 3000 K spots, mirror halo and niche LED; the onyx wall glows at about 2700 K.
- Daylight: a late-afternoon sun from the west-south-west at 4800 K, with a physical sky and window portals.

## Audit loop (what the automated checks changed)
See `audit/clearance.md` and `audit/clearance.png`. Every door, drawer and appliance door is swept through its full arc in 5° steps. Every circulation path is measured as the widest corridor between its ends: at least 0.80 m for walkways, 0.60 m for fixture approaches and 0.55 m for bed access. Final state: 0 collisions, 0 overlapping swings, all 15 paths pass.

## Files
- `layout.py`: all dimensions (measured plan, design decisions, furniture, lights, cameras, shots)
- `rooms/*.py`: one generator per room
- `lib/`: geometry, materials, shell, furniture, lights and world
- `build.py`: rebuilds the house (`--mode clay` or `--mode final`)
- `tools/plan_audit.py`: plan-reading overlay
- `tools/clearance_audit.py`: door-swing and walkway audit
- `tools/render_views.py`: eye-level stills
- `tools/walkthrough.py`: walkthrough frames
- `tools/encode.py`: video assembly
- `tools/package_blend.py`: adds the keyframed tour cameras to the .blend
