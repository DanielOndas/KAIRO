# Hardware and assembly plan

2026-12-13 | Planning, unvalidated

## Architecture

- Main MCU candidate: ESP32-S3 (N16R8 variant, 16 MB flash and 8 MB PSRAM candidate); KairoOS on ESP-IDF/FreeRTOS.
- Wireless coprocessor candidate: ESP32-C5 for dual-band Wi-Fi and possible IoT protocols. Confirm driver maturity, host interface, availability, radio coexistence and power. S3-only initial bench development is an alternative.
- Screen left; circular navigation pad and Back/OK/FN right; monochrome OLED size/resolution TBD (2–2.4 inch, 128x64 candidate only).
- Intended core interfaces: SPI/I2C/UART/SDMMC as appropriate; IR timing peripheral; GPIO for buttons; USB device interface. No pinout selected.
- Removable internal radio/tag modules and protected external expansion. Top/rear attachment depends on module; optional cables for bench work. Define keying, voltage levels, current limits, retention and detection. Do not assume hot-plug support.
- Dedicated IR window: enhanced 940 nm TX plus wider-band RX target; consider demodulating and raw carrier sensing. Exact receiver/driver parts and actual distance TBD. 5–10 m is an untested aspiration; check optical transmission through shell and thermal/current limits.
- IR learning and remote profiles for owned appliances, signal inspection; actual protocol coverage depends on receiver and firmware.
- Internal antennas plus optional external antennas. Validate clearance, detuning, regulatory limits and coexistence before transmitting.
- No accelerometer, dedicated RTC or USB host. Software clock can sync through KairoLink or optional network; full power loss may invalidate the time.
- Single RGB LED, vibration motor with driver; no speaker. Candidate fuel gauge and temperature sensor; reset/boot controls accessible internally for USB recovery. Ambient light sensor optional, not approved.

## Power and assembly

Use protected battery pack, proper charge/power management and keyed removable battery connector. Do not solder directly to cells. True hold-to-power and emergency restart need hardware support. Proposed timings: short press sleep/wake, 2 s power on, 3 s shutdown menu, 10 s restart; validate behavior. Radios enabled only as needed; use low-power states and appropriate module power management. Battery capacity/runtime undecided until measured. Basic water protection is a goal, not a waterproof claim.

Begin USB-powered with preassembled development boards and breadboard connections. Progress to hybrid soldered prototype with reliable removable connectors, then portable enclosure. Use supervised through-hole soldering where necessary and qualified assembly for fine-pitch components. No loose breadboard wiring for portable battery power. Custom PCB follows validated bench design; white solder mask/gold appearance is a final target. Initial prototype boards need not match.

## Mechanical and storage proposals

150 x 65 x 25 mm is the latest promotional-model reference, not a mechanical constraint. Final dimensions/weight TBD. Consider acrylic panels with printed frame, translucent PETG or professional clear-shell fabrication; evaluate finish, electrical insulation, strength and RF/IR transmission.

Internal user storage plus MicroSD (32 GB provisional). Candidate flash layout: firmware and rollback slots, user filesystem and settings, adjusted for real bootloader/partition overhead. Preserve recovery path and validate supported rollback versions.

## Budget and validation

Initial maximum 3,000 CZK including delivery/reserve; an illustrative staged split is 800 core, 500 wireless, 750 other modules, 650 portable integration, 300 reserve. Not supplier quotations; custom PCB manufacturing not guaranteed in this budget. Do not buy before approval.

Before integration: inventory parts, validate power/logic compatibility and connector pinout, confirm RF/legal constraints, test individual functions in owned lab, measure consumption, and document failures. Separate simulated results from physical measurements. No validated schematic, PCB, BOM, range or runtime yet.
