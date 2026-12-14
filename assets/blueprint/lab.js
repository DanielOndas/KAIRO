(() => {
  const dialog = document.querySelector("#lab"),
    entry = document.querySelector(".enter-lab");
  const panel = dialog.querySelector("#blueprint"),
    exit = dialog.querySelector(".leave");
  if (!exit) return;
  const $ = (q) => dialog.querySelector(q);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ghost = document.querySelector(".ghost");
  ghost.innerHTML = window.KairoDrawing.pcb
    .map((d) => '<path d="' + d + '"/>')
    .join("");
  ghost.parentElement.onpointermove = (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    ghost.style.transform =
      "translate(" +
      (e.clientX / innerWidth - 0.5) * 24 +
      "px," +
      (e.clientY / innerHeight - 0.5) * 16 +
      "px)";
  };
  const pointer = [
    document.querySelector("#kumo-pointer"),
    document.querySelector("#kumo-tip"),
  ];
  const gate = $(".gate"),
    hatch = $(".hatch"),
    thread = $(".thread");
  let frame,
    closing = false,
    origin,
    animations = [];
  function run(
    el,
    frames,
    duration,
    delay = 0,
    easing = "cubic-bezier(.22,.75,.22,1)",
  ) {
    const a = el.animate(frames, { duration, delay, easing, fill: "both" });
    animations.push(a);
    return a;
  }
  function clear() {
    cancelAnimationFrame(frame);
    animations.forEach((a) => a.cancel());
    animations = [];
  }
  function reveal() {
    dialog.classList.add("inside");
    panel.inert = false;
    dialog.dispatchEvent(new Event("enterlab"));
    exit.focus({ preventScroll: true });
  }
  function bounds() {
    const box = gate.getBoundingClientRect();
    return (
      "inset(" +
      Math.max(0, (dialog.clientHeight - box.height) / 2) +
      "px " +
      Math.max(0, (dialog.clientWidth - box.width) / 2) +
      "px)"
    );
  }
  const audioButton = document.querySelector(".lab-sound");
  let audio;
  audioButton.onclick = () => {
    const enabled = audioButton.getAttribute("aria-pressed") !== "true";
    audioButton.setAttribute("aria-pressed", enabled);
    audioButton.textContent = enabled ? "Sound on" : "Sound off";
  };
  function latch() {
    if (
      audioButton.getAttribute("aria-pressed") !== "true" ||
      !window.AudioContext
    )
      return;
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    for (const [offset, hz, duration] of [
      [0, 690, 0.055],
      [0.045, 390, 0.07],
      [0.96, 1100, 0.04],
      [1.04, 164, 0.31],
      [1.09, 328, 0.18],
    ]) {
      const o = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime + offset;
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 0.65, t + duration);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      o.connect(gain);
      gain.connect(audio.destination);
      o.start(t);
      o.stop(t + duration);
    }
  }
  const drawing = $(".drawing");
  entry.onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (dialog.open) return;
    origin = scrollY;
    panel.inert = true;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.append(...pointer);
    hatch.style.display = reduced.matches ? "none" : "grid";
    if (reduced.matches) {
      reveal();
      return;
    }
    latch();
    run(
      $(".guides"),
      [
        { opacity: 0, transform: "scale(.42)" },
        { opacity: 1, transform: "none", offset: 0.42 },
        { opacity: 0.75, transform: "none", offset: 0.75 },
        { opacity: 0, transform: "scale(1.45)" },
      ],
      1180,
      70,
    );
    const crop = bounds(),
      ease = "cubic-bezier(.75,0,.15,1)";
    run(
      gate,
      [
        { opacity: 0, transform: "scale(.86) translateY(28px)" },
        { opacity: 1, transform: "none" },
      ],
      350,
    );
    run(
      thread,
      [
        { transform: "translateY(-55vh)" },
        { transform: "translateY(7px)", offset: 0.8 },
        { transform: "none" },
      ],
      570,
    );
    run(
      $(".meter i"),
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      910,
      110,
      "linear",
    );
    const start = performance.now();
    function tick(now) {
      const n = Math.max(
        0,
        Math.min(100, Math.round((now - start - 110) / 9.1)),
      );
      $("output").textContent = String(n).padStart(2, "0") + "%";
      $(".stage span").textContent =
        n < 45
          ? "Opening assembly"
          : n < 85
            ? "Tracing edges"
            : "Drawing ready";
      if (n < 100) frame = requestAnimationFrame(tick);
    }
    tick(start);
    run(hatch, [{ opacity: 1 }, { opacity: 0 }], 240, 1020);
    run(
      drawing,
      [
        { opacity: 0, clipPath: crop },
        { opacity: 1, clipPath: crop, offset: 0.21 },
        { opacity: 1, clipPath: "inset(0px 0px)" },
      ],
      620,
      1000,
      ease,
    );
    run(
      $(".layout"),
      [
        { transform: "scale(1.13)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      650,
      1230,
    );
    run(
      $(".bp-head"),
      [
        { transform: "translateY(-40px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      480,
      1350,
    );
    const finish = run(
      $(".bp-foot"),
      [
        { transform: "translateY(35px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      470,
      1350,
    );
    finish.onfinish = () => {
      if (!closing) {
        clear();
        hatch.style.display = "none";
      }
    };
    const handoff = run(thread, [{ opacity: 1 }, { opacity: 0 }], 220, 1030);
    handoff.onfinish = () => {
      if (!closing) reveal();
    };
  };
  function close(home = false) {
    if (closing || !dialog.open) return;
    closing = true;
    const complete = dialog.classList.contains("inside");
    dialog.classList.remove("inside");
    dialog.dispatchEvent(new Event("leavelab"));
    clear();
    panel.inert = true;
    const done = () => {
      clear();
      dialog.close();
      document.body.append(...pointer);
      if (home && location.hash === "#device") {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      (home ? document.querySelector("header .brand") : entry).focus({ preventScroll: true });
      window.scrollTo({ top: home ? 0 : origin, behavior: "instant" });
      closing = false;
    };
    if (reduced.matches || !complete) {
      done();
      return;
    }
    run(
      drawing,
      [
        { clipPath: "inset(0 0)", opacity: 1 },
        { clipPath: "inset(38% 36%)", opacity: 0.8, offset: 0.73 },
        { clipPath: "inset(50% 42%)", opacity: 0 },
      ],
      450,
      0,
      "cubic-bezier(.68,0,.23,1)",
    ).onfinish = done;
  }
  exit.onclick = () => close();
  dialog.querySelector(".lab-home")?.addEventListener("click", () => close(true));
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
})();
