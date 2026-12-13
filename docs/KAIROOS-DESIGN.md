# KairoOS experience design

2026-12-13 | Approved interaction preferences; mockups are not implementation

## UI system

Default modern monochrome; switchable themes (modern, retro, terminal, minimal), fonts and icon packs. English only initially. Switchable home screens (Kumo, dashboard, app launcher, clock are proposed layouts) and app menu grid/list. Individual applications and grouped categories both available. Pinned apps and favorites shortcut page. Smooth sliding transitions with configurable navigation/reduced motion; adjustable text size. Status bar automatically hidden in fullscreen apps. One foreground app; system services may run as needed. Consistent system theme across apps, small notification pop-ups, animated application icon loading screen. No built-in games. Kumo throughout with optional visibility.

## Controls and onboarding

Retro terminal startup, interactive first-time setup guided by Kumo. Introduce controls, appearance, radios-off default and optional PIN. Short FN proposed as assignable shortcut; long FN opens quick settings. Screenshots via button combination and quick settings; exact combination TBD. Haptics only for important actions. Standard QWERTY on-screen keyboard controlled with D-pad. Optional custom device name and startup message. Lock screen Kumo + PIN, configurable auto-lock, rate limiting and restricted USB access while locked are security design goals; PIN alone is not a claim of encrypted storage.

## Launcher and tools

Proposed categories: Wireless (Wi-Fi, BLE, Sub-GHz and conditional Zigbee/Thread), Identification (NFC, RFID, iButton), Hardware (IR, GPIO, USB, serial terminal, modules), Networking (owned-network explorer, channel/connection diagnostics, latency), System (files, apps, settings, information, Kumo). Tool availability depends on validated hardware.

Use clear module status, explicit activation, consistent navigation, switchable visualization views (graphs or simple indicators), local diagnostic history and per-app configurable saving. Show simulated data as simulated. BLE RSSI is relative signal strength, not direction or reliable exact distance. IR remote profiles and learning for owned equipment. No unauthorized interception, credential collection or disruptive use.

## Storage and settings

Traditional folder manager, internal and MicroSD storage, universal search for apps and files. Proposed file actions: create/rename/copy/move/delete/view. Settings groups: Appearance, Display, Connectivity, Controls, Security, Storage, Kumo, Power, System. Quick settings: radios, brightness, vibration, LED, lock, active modules, screenshots (proposed). OLED sleep/pixel protection. Detailed logs with export; local activity history, avoid collecting private data. Selective or full factory reset; confirm destructive actions and document what is erased.

## Firmware and packages

Custom ESP-IDF firmware; application install via MicroSD or USB only. Simple installer with permissions approved at installation and first use as appropriate. Developer mode always accessible, without bypassing security/permissions. Stable, Beta and Developer channels; default Stable proposed. Automatic version checking with user-approved USB firmware updates. USB recovery and selectable compatible rollback versions; validate integrity/compatibility and recovery procedures. No Wi-Fi installation or firmware flashing. Offline core operation.
