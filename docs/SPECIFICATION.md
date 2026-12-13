# KAIRO — Product specification

Revision: 0.1 | Status: Planning | Updated: 2026-12-13

## Approved design requirements

| Item | Decision |
| --- | --- |
| Orientation | Horizontal handheld |
| Display | OLED; size, resolution and color capability TBD |
| Navigation | Physical directional pad (D-pad) |
| Enclosure | Transparent |
| Hardware architecture | Modular |
| Maximum initial budget | 3,000 CZK |

These six decisions are approved by the project owner. They supersede earlier conflicting proposals, including the IPS display. Other technical targets remain provisional.

## Product scope

KAIRO (回路, electrical circuit) is a standalone, affordable, repairable wireless and electronics exploration multitool inspired by Flipper Zero, with selected Flipper One-style networking features.

- Built-in Wi-Fi; 2.4 and 5 GHz are target bands, subject to validation.
- BLE, Sub-GHz, NFC, low-frequency RFID, infrared, iButton, USB and GPIO are intended capability areas; full protocol parity is a long-term goal, not an implemented claim.
- Network diagnostics, wireless updates and local browser/desktop connectivity are proposed.
- Zigbee and Thread are proposed, subject to hardware and firmware support.
- MicroSD storage, USB-C charging, rechargeable battery and standalone operation are targets.
- KairoOS firmware, KairoLink desktop companion and an extensible application ecosystem are proposed.

## Design and engineering implications

- Keep the OLED and D-pad accessible in a landscape enclosure. Screen size, display color, button count and dimensions remain open.
- Prototype removable modules before designing a custom PCB; define protected connectors, voltage levels and mechanical retention before integration.
- Evaluate transparent enclosure materials, antenna clearance, durability and electrical insulation. Avoid assuming transparent filament will print optically clear.
- Evaluate ESP32-S3 and ESP32-C5 architecture; processor and module selections are not finalized.
- The initial 3,000 CZK ceiling is a maximum, not a spending target. Track components, shipping and prototype expenses against it. Reuse equipment where practical. Do not purchase parts without approval.

## Testing and privacy

Test only owned or explicitly authorized equipment, with potentially disruptive experiments confined to an isolated lab and applicable radio regulations observed. Do not collect other people's private communications or publish credentials or personal information.

## Next milestones

1. Finalize feature acceptance criteria and module boundaries.
2. Select OLED size/type, D-pad layout and preliminary enclosure dimensions.
3. Validate component compatibility, power budget, radio coexistence and estimated landed cost.
4. Build a virtual UI prototype and individual bench prototypes.
5. Integrate and validate the modular hardware before a custom PCB.

No hardware or software capabilities have yet been validated. No purchases are authorized by this specification.
