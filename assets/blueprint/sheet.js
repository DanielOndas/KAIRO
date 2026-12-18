(() => {
  const root = document.querySelector("#blueprint"),
    G = window.KairoDrawing;
  if (!root || !G) return;
  const lab = root.closest("dialog");
  const stages = [
    [
      "Shell",
      0.12,
      "Outer shell",
      "The two halves of the smoke-tinted shell meet along the side seam. Dimensions show the proposed enclosure in millimetres.",
    ],
    [
      "Layers",
      0.355,
      "Five layers",
      "The front lifts away from the screen and switch deck. Beneath the board, the battery sits inside the rear shell.",
    ],
    [
      "Board",
      0.59,
      "Mainboard",
      "Two proposed processors share the mainboard. Select a numbered point to inspect a component.",
    ],
    [
      "Rear",
      0.765,
      "Rear modules",
      "The battery, antenna loops and two removable cards sit on the back of the board. Select a point to explore.",
    ],
    [
      "X-ray",
      0.9275,
      "Board X-ray",
      "Drag across the board to compare the line drawing with the Blender render.",
    ],
  ];
  const parts = [
    [
      2,
      "ESP32-S3",
      "The proposed main processor would run KairoOS, read the controls and update the display.",
      210,
      865,
    ],
    [
      2,
      "ESP32-C5",
      "A second module would handle dual-band Wi-Fi. Radio coexistence still needs bench testing.",
      1380,
      126,
    ],
    [
      3,
      "CC1101",
      "The upper card carries a sub-GHz transceiver, a crystal and a chip antenna.",
      957,
      86,
    ],
    [
      3,
      "ST25R3916",
      "The lower card pairs the proposed NFC controller with a separate low-frequency interface.",
      1346,
      744,
    ],
    [
      3,
      "Battery pack",
      "The 69 × 40 mm pack sits under the illustrated antenna loops and connects through a removable plug.",
      251,
      830,
    ],
    [
      0,
      "OLED display",
      "A recessed window protects the monochrome screen. The panel size is still provisional.",
      355,
      205,
    ],
  ];
  const $ = (q) => root.querySelector(q);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (x, a, b) => {
    let v = clamp((x - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
  function dim(a, b, dist, value) {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      L = Math.hypot(x, y);
    return (
      '<g transform="translate(' +
      a +
      ") rotate(" +
      (Math.atan2(y, x) * 180) / Math.PI +
      ')"><path class="rule" d="M0 5V' +
      (dist + 15) +
      "M" +
      L +
      " 5V" +
      (dist + 15) +
      "M0 " +
      dist +
      "H" +
      L +
      "m-16 -6l16 6 -16 6M16 " +
      (dist - 6) +
      'l-16 6 16 6"/><text class="dimension" text-anchor="middle" x="' +
      L / 2 +
      '" y="' +
      (dist + 39) +
      '">' +
      value +
      "</text></g>"
    );
  }
  const [a, b, c] = G.dims,
    o = G.origin;
  const oled = [
    (G.x[0] - o[0]) / 180,
    (G.x[1] - o[1]) / 180,
    (o[0] - G.y[0]) / 96,
    (o[1] - G.y[1]) / 96,
    ...o,
  ];
  const names = ["base", "pack", "pcb", "deck", "lid", "rear"];
  const layers = names
    .map(
      (n) =>
        '<g id="bp-' +
        n +
        '">' +
        G[n]
          .map((d, i) =>
            d
              ? '<path class="edge ' +
                ["", "detail", "foil"][i] +
                '" d="' +
                d +
                '"/>'
              : "",
          )
          .join("") +
        (n === "lid"
          ? '<path id="bp-screen" fill="#efe9da" transform="matrix(' +
            oled +
            ')" d="' +
            G.screen +
            '"/>'
          : "") +
        "</g>",
    )
    .join("");
  const leaders = parts
    .map(([, name, , x, y], i) => {
      const [px, py] = G.pins[i],
        mid = (py + y) / 2;
      return (
        '<g><path class="rule" pathLength="1" d="M' +
        px +
        " " +
        py +
        "V" +
        mid +
        "L" +
        x +
        " " +
        y +
        '"/><circle cx="' +
        px +
        '" cy="' +
        py +
        '" r="7" fill="#ff9053"/></g>'
      );
    })
    .join("");
  root.innerHTML = `<div class="drawing">
<div class="bp-head"><div class="brandmark"><img src="assets/kumo.png" alt="">KAIRO Minus <span lang="ja">カイロ</span></div>
<div class="serial micro"><span>Assembly study &nbsp; / &nbsp; 002</span><b>Rev B · Concept</b></div></div>
<div class="layout">
<div class="readout"><div class="index micro"></div><h2></h2><p class="desc" aria-live="polite"></p>
<div class="compare micro" hidden>Line<input aria-label="Show more of the Blender render" type="range" min="0" max="100" value="100">Render</div>
<div class="bp-command micro"><button class="auto" type="button">Play</button><span> / </span><span class="hint">Scroll to explore ↓</span></div></div>
<div class="canvas">
<svg viewBox="0 0 1600 1000" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="bp-etched"><rect width="1600" height="1000"/></clipPath><clipPath id="bp-left"><rect width="1600" height="1000"/></clipPath><clipPath id="bp-right"><rect width="1600" height="1000"/></clipPath></defs>
<path d="M0 34V0H34 M1566 0H1600V34 M0 966V1000H34 M1566 1000H1600V966" stroke="#829397" fill="none" stroke-width="2"/>
<g id="bp-guide" stroke="#93a5aa" opacity=".6" stroke-dasharray="9 10" stroke-width="1.5" fill="none">
<path d="M100 500H1500M800 25V975"/><circle cx="800" cy="500" r="13"/></g>
<g id="bp-assembly">${layers}</g>
<g id="bp-measures">${dim(a, b, 123, "150 mm")}${dim(c, a, 69, "65 mm")}</g>
<g id="bp-leaders">${leaders}</g>
<g id="bp-guideposts" fill="none" stroke="#c6d3d4" stroke-dasharray="7 9" stroke-width="1.5"></g>
<g id="bp-labels">${[
    "01   SHELL",
    "02   DISPLAY",
    "03   BOARD",
    "04   BATTERY",
    "05   BASE",
  ]
    .map((t, i) => {
      const x = [110, 1170, 120, 1170, 174][i],
        y = [135, 250, 500, 573, 872][i];
      return (
        '<g transform="translate(' +
        x +
        " " +
        y +
        ')"><text class="annotation" y="-13">' +
        t +
        '</text><path class="rule" d="' +
        [
          "M0 0H176l107 62",
          "M190 0H0l-188 67",
          "M0 0H180l245 43",
          "M190 0H0l-229 65",
          "M0 0H180l365 12",
        ][i] +
        '"/></g>'
      );
    })
    .join("")}</g>
<image id="bp-photo" clip-path="url(#bp-left)" href="assets/blueprint/film.webp" width="1600" height="1000"/>
<g id="bp-split"><path d="M0 20V980" class="rule"/><circle r="23" cy="500" fill="#ff9053"/><path d="M-5 493l-7 7 7 7M5 493l7 7 -7 7" stroke="#13191c" fill="none" stroke-width="3"/></g>
</svg>
<div class="bp-pins">${parts.map(([, name, , x, y], i) => '<button type="button" class="pin" aria-label="Inspect ' + name + '" aria-pressed="false" style="left:' + x / 16 + "%;top:" + y / 10 + '%"><span>0' + (i + 1) + "</span></button>").join("")}</div>
</div></div>
<div class="bp-foot micro"><div class="bp-progress"></div>
<div class="steps" role="group" aria-label="Drawing views">${stages.map(([label], i) => '<button type="button"><b>0' + (i + 1) + "</b>" + label + "</button>").join("")}</div>
<a class="skip-drawing" href="#device">Skip drawing ↓</a></div>
</div>`;
  const pins = [...root.querySelectorAll(".pin")],
    tabs = [...root.querySelectorAll(".steps button")];
  const sheet = $(".drawing"),
    slider = $("input"),
    play = $(".auto"),
    dial = $(".compare"),
    description = $(".desc");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const groups = names.map((n) => $("#bp-" + n));
  const links = [...$("#bp-leaders").children];
  const attr = (el, k, v) => {
    if (el.getAttribute(k) !== String(v)) el.setAttribute(k, v);
  };
  const show = (el, v) => attr(el, "opacity", v.toFixed(3));
  const dashed = (el, p) => {
    attr(el, "pathLength", "1");
    if (p === 1) {
      el.removeAttribute("stroke-dasharray");
      return;
    }
    attr(el, "stroke-dasharray", p + " 1");
  };
  const etched = groups[2].querySelector(".foil");
  attr(etched, "clip-path", "url(#bp-etched)");
  const lines = [...groups[4].querySelectorAll(".edge")];
  let index = -1,
    active = -1,
    t = 0,
    task = 0,
    playing = false,
    queued = false,
    override = null;
  const cmp = $("#bp-split"),
    right = $("#bp-right rect"),
    left = $("#bp-left rect");
  function wipe(v) {
    if (v > 0) attr(groups[2], "clip-path", "url(#bp-right)");
    else groups[2].removeAttribute("clip-path");
    const x = 1600 * v;
    attr(left, "width", x);
    attr(right, "x", x);
    attr(cmp, "transform", "translate(" + x + " 0)");
    show(cmp, v > 0.002 && v < 0.998 ? 1 : 0);
    slider.value = Math.round(v * 100);
  }
  function select(i) {
    active = i;
    pins.forEach((pin, j) => pin.setAttribute("aria-pressed", j === i));
    description.textContent = i < 0 ? stages[index][3] : parts[i][2];
    if (i >= 0) {
      const name = document.createElement("span");
      name.className = "detail-name";
      name.textContent = "0" + (i + 1) + "  /  " + parts[i][1];
      description.prepend(name);
    }
  }
  function paint(p, intro = 1) {
    t = p;
    const state =
      p < 0.207 ? 0 : p < 0.473 ? 1 : p < 0.687 ? 2 : p < 0.843 ? 3 : 4;
    if (index !== state) {
      index = state;
      $(".index").textContent = "View 0" + (index + 1) + " / 05";
      $("h2").textContent = stages[index][2];
      tabs.forEach((el, i) =>
        i === index
          ? attr(el, "aria-current", "step")
          : el.removeAttribute("aria-current"),
      );
      dial.hidden = index !== 4;
      select(-1);
    }
    $(".bp-progress").style.transform = "scaleX(" + p + ")";
    const lift = ramp(p, 0.16, 0.32),
      focus = ramp(p, 0.39, 0.535),
      spread = lift * (1 - focus);
    const reverse = ramp(p, 0.65, 0.713) * (1 - ramp(p, 0.806, 0.872));
    const begin = Math.max(intro, ramp(p, 0, 0.115));
    const mobile =
      sheet.clientWidth < 720 && sheet.clientHeight > sheet.clientWidth;
    const z = (mobile ? 0.51 : 0.59) * spread,
      scale = 1 - z;
    const separation = lift + focus * 0.3;
    const gap = mobile ? 430 : 363;
    const dx = mobile ? 65 : 240;
    const trans = (n) =>
      "translate(" +
      (800 + dx * n * separation * scale) +
      " " +
      (500 + gap * n * separation * scale) +
      ") scale(" +
      scale +
      ") translate(-800 -500)";
    groups.forEach((el, i) => {
      const n = 2 - i;
      if (i < 5) attr(el, "transform", trans(n));
      let alpha = [0.62, 0.08, 0.096, 0.105, 1, reverse][i];
      if (i === 2) alpha = (0.08 + 0.92 * lift) * (1 - reverse);
      else if (i !== 5)
        alpha = (alpha + (1 - alpha) * lift) * (1 - ramp(p, 0.39, 0.483));
      show(el, alpha * (i === 4 ? 1 : begin));
    });
    for (let j = 0; j < lines.length; j++)
      dashed(lines[j], ramp(begin, [0, 0.24, 0.55][j], [0.52, 0.88, 1][j]));
    show($("#bp-screen"), ramp(begin, 0.56, 1) * 0.92);
    const meas = ramp(begin, 0.45, 1) * (1 - ramp(p, 0.138, 0.235));
    show($("#bp-measures"), meas);
    for (const line of root.querySelectorAll("#bp-measures path"))
      dashed(line, meas);
    show($("#bp-guide"), 0.32 * (1 - focus));
    show($("#bp-labels"), ramp(spread, 0.82, 1) * (mobile ? 0.02 : 1));
    const posts = $("#bp-guideposts");
    show(posts, spread * 0.64);
    attr(
      posts,
      "transform",
      "translate(800 500) scale(" + scale + ") translate(-800 -500)",
    );
    if (spread > 0)
      posts.innerHTML = G.dims
        .map(
          ([x, y]) =>
            '<path d="M' +
            (x - dx * 2 * separation) +
            " " +
            (y - gap * 2 * separation) +
            "l" +
            dx * 4 * separation +
            " " +
            gap * 4 * separation +
            '"/>',
        )
        .join("");
    // Draw the copper after the board separates, before bringing up the callouts.
    attr($("#bp-etched rect"), "width", 1600 * ramp(p, 0.397, 0.554));
    const appear =
      state === 0
        ? meas
        : state === 2
          ? ramp(p, 0.49, 0.565) * (1 - ramp(p, 0.64, 0.687))
          : state === 3
            ? ramp(p, 0.69, 0.74) * (1 - ramp(p, 0.805, 0.843))
            : 0;
    pins.forEach((el, i) => {
      const amount = parts[i][0] === index ? appear : 0;
      el.hidden = amount < 0.2;
      el.style.opacity = amount;
      show(links[i], amount);
      if (amount) dashed(links[i].firstChild, amount);
    });
    const f = override === null ? ramp(p, 0.87, 0.985) : override;

    wipe(f);
  }
  function span() {
    return Math.max(1, root.offsetHeight - sheet.offsetHeight);
  }
  function position() {
    return clamp(-root.getBoundingClientRect().top / span());
  }
  function jump(v) {
    if (lab) {
      lab.scrollTop = span() * v;
      return;
    }
    window.scrollTo({
      top: root.getBoundingClientRect().top + window.scrollY + span() * v,
      behavior: "instant",
    });
  }
  function halt() {
    cancelAnimationFrame(task);
    playing = false;
    play.textContent = "Play";
    play.classList.remove("on");
  }
  let entry = 0;
  function animate(to, ms, auto = false) {
    halt();
    override = null;
    entry = 1;
    if (reduced.matches) {
      paint(to);
      return;
    }
    const start = position(),
      now = performance.now();
    if (auto) {
      playing = true;
      play.textContent = "Pause";
      play.classList.add("on");
    }
    function step(time) {
      const q = clamp((time - now) / ms),
        p = start + (to - start) * (auto ? q : ramp(q, 0, 1));
      jump(p);
      paint(p);
      if (q < 1) task = requestAnimationFrame(step);
      else halt();
    }
    task = requestAnimationFrame(step);
  }
  tabs.forEach((el, i) =>
    el.addEventListener("click", () =>
      animate(stages[i][1], 320 + Math.abs(t - stages[i][1]) * 660),
    ),
  );
  play.onclick = () => {
    if (playing) return halt();
    if (t > 0.985) {
      jump(0);
      paint(0);
    }
    animate(1, Math.max(1500, (1 - position()) * 17500), true);
  };
  pins.forEach((el, i) => {
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && !playing) {
        halt();
        select(i);
      }
    });
    el.addEventListener("click", () => {
      halt();
      select(i);
    });
    el.addEventListener("focus", () => {
      halt();
      select(i);
    });
  });
  slider.oninput = () => {
    halt();
    override = slider.value / 100;
    wipe(override);
  };
  const svg = $(".canvas svg");
  let dragId = null;
  function drag(e) {
    if (e.pointerId !== dragId) return;
    const box = svg.getBoundingClientRect();
    override = clamp((e.clientX - box.left) / box.width);
    wipe(override);
  }
  svg.style.touchAction = "pan-y";
  svg.addEventListener("pointerdown", (e) => {
    if (index !== 4) return;
    halt();
    dragId = e.pointerId;
    svg.setPointerCapture(dragId);
    drag(e);
  });
  svg.addEventListener("pointermove", drag);
  svg.addEventListener("lostpointercapture", () => (dragId = null));
  for (const event of ["wheel", "touchstart", "pointerdown"])
    window.addEventListener(
      event,
      (e) => {
        if (!play.contains(e.target)) halt();
      },
      { passive: true },
    );
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      select(-1);
      halt();
    } else if (
      [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        "Home",
        "End",
        " ",
      ].includes(e.key) &&
      e.target !== play
    )
      halt();
  });
  function update() {
    queued = false;
    if (
      reduced.matches ||
      playing ||
      (lab && !lab.classList.contains("inside"))
    )
      return;
    const rect = root.getBoundingClientRect();
    if (rect.top > innerHeight || rect.bottom < 0) return;
    const p = position();
    if (Math.abs(p - t) > 0.001) override = null;
    if (entry === 0 && rect.top < innerHeight * 0.68) {
      entry = -1;
      const now = performance.now();
      const intro = (time) => {
        if (entry === 1) return;
        const q = clamp((time - now) / 1380);
        paint(position(), q);
        if (q < 1) requestAnimationFrame(intro);
        else entry = 1;
      };
      requestAnimationFrame(intro);
    }
    if (entry !== -1) paint(p, entry);
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }
  if (!document.getElementById("device")) $(".skip-drawing").remove();
  root.classList.add("ready");
  function init() {
    halt();
    override = null;
    // On a page switch, show the drawing immediately; keep its scroll animations.
    entry = reduced.matches || (root.dataset.standalone && document.documentElement.dataset.internalArrival==='true') ? 1 : 0;
    paint(0, entry);
    schedule();
  }
  if (lab || root.dataset.standalone) {
    $(".skip-drawing")?.remove();
    $(".brandmark").innerHTML =
      '<button class="scout" aria-label="Let Kumo inspect a component"><img src="assets/kumo.png" alt=""></button>KAIRO / Lab';
    $(".serial").innerHTML =
      '<a href="KAIRO-Sheet.svg" download="KAIRO-Sheet.svg">A3 SVG ↓</a>' + (lab ? '<button type="button" class="leave">Exit　×</button>' : '');
    if (lab) {
      lab.addEventListener("enterlab", init);
      lab.addEventListener("leavelab", () => {
        halt();
        entry = 1;
      });
    }
    $(".scout").onclick = () => {
      const i = Math.floor(Math.random() * parts.length);
      halt();
      entry = 1;
      override = null;
      const next = stages[parts[i][0]][1];
      if (!reduced.matches) jump(next);
      paint(next);
      select(i);
      if (reduced.matches) return;
      const icon = $(".scout img"),
        a = icon.getBoundingClientRect(),
        b = pins[i].getBoundingClientRect();
      const x = b.x - a.x,
        y = b.y - a.y - 28;
      icon.animate(
        [
          { transform: "none" },
          ...Array.from({ length: 9 }, (_, j) => {
            const k = (j + 1) / 9;
            return {
              transform:
                "translate(" +
                x * k +
                "px," +
                (y * k + Math.sin(k * 20) * 6) +
                "px) rotate(" +
                (j % 2 ? 7 : -7) +
                "deg)",
              offset: k * 0.65,
            };
          }),
          { opacity: 0, offset: 0.87 },
          { transform: "none", opacity: 0, offset: 0.88 },
          { opacity: 1 },
        ],
        { duration: 1550 },
      );
    };
  }
  init();
  reduced.addEventListener("change", init);
  (lab || window).addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
})();
