# KAIRO — Hardware and interaction planning draft

Date: 2026-12-13
Status: Planning draft aligned with approved specification revision 0.2. Technical proposals remain unvalidated.

## Form factor targets
- Horizontal enclosure, larger than the earlier 130 × 55 × 28 mm concept as needed for capability and module clearance. Exact dimensions and weight target TBD.
- Monochrome OLED approved; approximately 2 inches is a provisional candidate. Exact size and resolution TBD.
- Screen on left and D-pad, Back, OK and programmable (FN) button on right are the proposed layout of approved controls; separate power button remains proposed.
- Smoked transparent acrylic front/back plates with a 3D-printed structural frame are a candidate for the first enclosure. Final material, dimensions and fastening depend on bench hardware.

- Final PCB aesthetic: white solder mask with gold details; actual fabrication finish and cost TBD.

## Modular architecture
- Internal and external modularity is approved; exact module boundaries remain provisional.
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

## Decisions remaining
1. Module boundaries, interfaces and mechanical retention.
2. Monochrome OLED size, resolution and control placement.
3. Enclosure dimensions, smoke tint, materials, weight and PCB fabrication finish.
4. Final processors, module choices and bill of materials after compatibility and cost checks.
