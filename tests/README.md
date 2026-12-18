# Website navigation regression test
From the website worktree, serve the repository with `python3 -m http.server 8765 --bind 127.0.0.1` and run `node tests/navigation.cjs` with Playwright available. Optionally set PLAYWRIGHT_MODULE and CHROME_PATH to local installations.

The test covers the four page links, active glass navigation, funding values, independent blueprint and working studio, mobile layout, and backward-compatible legacy hash links. External requests are blocked for the test; no actual waitlist signup or donation is submitted.


Performance checks also verify that hovering a link prefetches its HTML only,
internal navigation bypasses the artificial Lab intro, Studio can navigate
back to Support, and Home is usable without waiting for third-party widgets.
The first visible content uses a 200 ms arrival animation without full-page
snapshot capture; reduced-motion users get no arrival animation.
