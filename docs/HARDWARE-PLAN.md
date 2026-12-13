# KAIRO — Hardware and interaction planning draft

Date: 2026-12-13
Status: PROPOSED — not approved or validated; the approved specification takes precedence.

## Form factor targets
- Horizontal enclosure, approximately 130 × 55 × 28 mm; target under 150 g.
- Approximately 2-inch OLED; exact dimensions, resolution and color remain open.
- Screen on left, directional pad and confirm/back controls on right; separate power button proposed.
- Clear acrylic front/back plates with a 3D-printed structural frame are a candidate for the first enclosure. Final material, dimensions and fastening depend on bench hardware.

## Modular architecture
- Base unit: display, navigation, main MCU, built-in Wi-Fi/BLE, storage, USB-C and battery.
- Internal replaceable boards for core radio and tag-reading capabilities; external expansion for optional sensors, Ethernet and GPS.
- Evaluate ESP32-S3 (main UI and USB OTG) and ESP32-C5 (dual-band Wi-Fi and IoT) as candidates. Validate coexistence, driver support, power and cost.
- Module connectors need mechanical keying, electrical protection and documented interfaces. Do not assume live swapping is safe.
- Do not design a custom PCB before validating the individual modules.

## Firmware and UX
- KairoOS: launcher, module status, files, settings, diagnostics and recovery.
- First prototype: screen/navigation, device status, Wi-Fi signal/channel visualization, local network diagnostics, BLE discovery in the authorized lab, and a module interface.
- Additional capabilities added incrementally after bench testing. Keep simulated features clearly marked.
- Offline core operation; optional KairoLink desktop companion and signed firmware updates later.

## Power and cost
- Target a protected rechargeable battery and appropriate USB-C charging/power management; capacity and runtime depend on measurements.
- Retain 3,000 CZK initial budget cap including shipping and reserve. No purchases approved.
- Reuse owned test hardware. Test only owned or explicitly authorized equipment in a controlled environment and comply with radio rules.

## Decisions awaiting owner approval
1. Internal modules plus external expansion versus an external-only module system.
2. Monochrome versus full-color OLED, size and layout.
3. Enclosure dimensions and panel materials.
4. Final processors, module choices and bill of materials after compatibility and cost checks.
