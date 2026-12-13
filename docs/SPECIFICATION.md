# KAIRO — Product specification

Revision: 0.2 | Status: Planning | Updated: 2026-12-13

## Approved design requirements

| Item | Decision |
| --- | --- |
| Orientation | Horizontal handheld |
| Display | Monochrome OLED; size and resolution TBD |
| Navigation | Physical D-pad, Back, OK and programmable button |
| Enclosure | Smoked transparent |
| Device size | Larger than earlier compact concept to accommodate more capabilities; exact dimensions TBD |
| PCB appearance | White solder mask with gold details; finish and manufacturing process TBD |
| Hardware architecture | Modular, with internal and external modules |
| Maximum initial budget | 3,000 CZK |

These requirements incorporate both rounds of owner-approved design decisions. They supersede earlier conflicting proposals, including IPS/full-color displays, fully clear enclosure and compact dimensions. Other technical targets remain provisional.

## Product scope

KAIRO (回路, electrical circuit) is a standalone, affordable, repairable wireless and electronics exploration multitool inspired by Flipper Zero, with selected Flipper One-style networking features.

- Built-in Wi-Fi; 2.4 and 5 GHz are target bands, subject to validation.
- BLE, Sub-GHz, NFC, low-frequency RFID, infrared, iButton, USB and GPIO are intended capability areas; full protocol parity is a long-term goal, not an implemented claim.
- Network diagnostics, wireless updates and local browser/desktop connectivity are proposed.
- Zigbee and Thread are proposed, subject to hardware and firmware support.
- MicroSD storage, USB-C charging, rechargeable battery and standalone operation are targets.
- KairoOS firmware, KairoLink desktop companion and an extensible application ecosystem are proposed.

## Design and engineering implications

- Keep the monochrome OLED and D-pad accessible in a landscape enclosure, with dedicated Back, OK and programmable controls. Screen size, resolution, control placement and exact dimensions remain open. The earlier 130 × 55 × 28 mm concept is not a fixed limit.
- Prototype internal replaceable modules and external expansion modules before designing a custom PCB; define protected connectors, voltage levels and mechanical retention before integration.
- Evaluate smoked transparent enclosure materials, tint, antenna clearance, durability and electrical insulation. Avoid assuming transparent filament will print optically clear.
- Target a white solder mask with gold visual accents on the eventual custom PCB. Check available fabrication finishes and costs; prototype boards need not match the final aesthetic.
- Evaluate ESP32-S3 and ESP32-C5 architecture; processor and module selections are not finalized.
- The initial 3,000 CZK ceiling is a maximum, not a spending target. Track components, shipping and prototype expenses against it. Reuse equipment where practical. Do not purchase parts without approval.

## Testing and privacy

Test only owned or explicitly authorized equipment, with potentially disruptive experiments confined to an isolated lab and applicable radio regulations observed. Do not collect other people's private communications or publish credentials or personal information.

## Next milestones

1. Finalize feature acceptance criteria and module boundaries.
2. Select monochrome OLED size/resolution, control layout, and preliminary enclosure dimensions from actual component sizes.
3. Validate component compatibility, power budget, radio coexistence and estimated landed cost.
4. Build a virtual UI prototype and individual bench prototypes.
5. Integrate and validate the modular hardware before a custom PCB.

No hardware or software capabilities have yet been validated. No purchases are authorized by this specification.
