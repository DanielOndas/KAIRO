# KAIRO — Consolidated product specification

Revision: 0.16 planning baseline | 2026-12-13

## Approved product direction

KAIRO カイロ is an independent landscape handheld for electronics, wireless experimentation and authorized network diagnostics, inspired by Flipper Zero with selected networking capabilities. It is not affiliated with Flipper Devices. Full protocol coverage is a long-term ambition rather than an implemented claim. The name is rendered in katakana (カイロ); the earlier 回路 branding is superseded.

| Area | Approved requirement |
| --- | --- |
| Display | Monochrome OLED, slightly recessed; no touchscreen |
| Controls | Circular D-pad, dedicated Back, OK, programmable FN; hold-to-power control |
| Enclosure | Glossy light-smoke transparent, rounded with angular details |
| Buttons | Flat matte hard plastic, white printed labels |
| Fasteners | Visible silver Torx |
| Board appearance | White PCB with gold details for final design |
| Modularity | Internal replaceable modules; top and rear external expansion |
| Expansion | Exposed GPIO plus recessed protected connectors; removable plastic covers |
| Power | Internal serviceable rechargeable battery, USB-C charging only |
| Feedback | Single RGB LED; vibration for important actions only; no speaker |
| Sensors | No motion sensor; no dedicated real-time clock |
| Clock | Software clock |
| Protection | Basic water protection target, no IP rating claimed |
| USB | Device mode only; USB recovery |
| Storage | MicroSD plus internal user storage |
| Wireless | Built-in Wi-Fi; radios off until needed; internal and optional external antennas |
| Infrared | Enhanced transmitter and receiver, wider protocol support |
| Assembly | Hybrid soldered and removable connections |
| OS | Custom KairoOS on ESP-IDF; offline-first with optional network access |
| Apps | Community ecosystem; installation by USB or MicroSD only |
| Companion | macOS initially, USB plus optional Wi-Fi |
| Security | Optional PIN, configurable auto-lock |
| Mascot | Kumo, animated spider, optional visibility |
| Startup | Retro terminal boot animation; interactive Kumo onboarding |
| Personalization | Custom device name and startup message |
| Edition | One standard edition; no accessories or dedicated packaging |
| Budget | Initial prototype ceiling 3,000 CZK including shipping and reserve; later crowdfunding target 5,000 CZK, separate from initial funding |

## Scope and priorities

Intended capabilities: Wi-Fi (2.4 and 5 GHz target), BLE, Sub-GHz, NFC, low-frequency 125 kHz RFID, infrared, iButton/1-Wire, USB, GPIO and MicroSD. Zigbee/Thread remain conditional candidates. Optional Ethernet, GPS and SDR expansion are future possibilities. No guarantee of all protocol support, simultaneous radios, range or runtime. Network diagnostics and educational experiments target owned/authorized systems.

Build a UI simulator and physical bench prototype in parallel; the simulator covers UI only, not hardware/radio emulation. Develop incrementally and test before integrating or printing a final enclosure. Repairability, offline operation, safe power and affordability take precedence over feature count.

## Outstanding decisions

Exact part numbers, display resolution, enclosure dimensions, battery capacity, RF layout, supported protocols, connectors/pinout, PCB materials and firmware partition sizes require engineering validation. Proposed values in other documents are not approved manufacturing specifications.

## Governance

Local project and public Git repository are the intended project records. Obtain explicit owner permission before every GitHub push. Do not publish private contact details, secrets, generated concept photos or unrelated work. No purchases or implementation authorized by this planning baseline.
