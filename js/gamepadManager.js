let keys = {},
  previous = {};
function pads() {
  try {
    return Array.from(navigator.getGamepads?.() || []);
  } catch {
    return [];
  }
}
function input(c) {
  if (c.pad === null) {
    let [g, b, l, r, ...a] = bindings[c.key].map((k) => +!!keys[k]);
    return [g, b, r - l, ...a];
  }
  let p = pads()[c.pad];
  if (!p) return [0, 0, 0];
  let v = (k) => p.buttons[k]?.value || 0,
    x = p.axes[0] || 0,
    d = opt.dead / 100;
  return [
    v(7),
    v(6),
    clamp(
      v(15) - v(14) ||
        (((Math.sign(x) * Math.max(0, Math.abs(x) - d)) / (1 - d)) * opt.sens) /
          100,
      -1,
      1,
    ),
    v(0),
    v(2),
    v(1),
    v(3),
  ];
}
function dialogInput(press) {
  let nodes = [...box.querySelectorAll("button,input,select")],
    el = document.activeElement,
    k = nodes.indexOf(el),
    step = +press(13) - press(12),
    dx = +press(15) - press(14);
  if (press(1)) {
    box.oncancel({ preventDefault() {} });
    return;
  }
  if (step) {
    nodes[(k + step + nodes.length) % nodes.length].focus();
    return;
  }
  if (el?.tagName === "SELECT" && dx) {
    let a = [...el.options].filter((o) => !o.disabled);
    el.value =
      a[(a.indexOf(el.selectedOptions[0]) + dx + a.length) % a.length].value;
    el.onchange();
  }
  if (el?.type === "range" && dx) {
    el.value = +el.value + dx * 5;
    el.oninput();
  }
  if (el?.type === "text") {
    let chars = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    if (dx)
      el.value =
        el.value.slice(0, -1) +
        chars[
          (chars.indexOf(el.value.slice(-1).toUpperCase()) +
            chars.length +
            dx) %
            chars.length
        ];
    if (press(2)) el.value = el.value.slice(0, -1);
    if (press(0) && el.value.length < 12) el.value += "A";
    el.onchange();
  } else if (press(0) && el?.tagName === "BUTTON") el.click();
}
function disconnect(index) {
  delete previous[index];
  let i = drivers.findIndex((d) => d.pad === index);
  if (i < 0) return;
  if (mode === "home") {
    drivers.splice(i, 1);
    closePanel();
  } else if (mode !== "end" && !missing.includes(i)) {
    drivers[i].pad = cars[i].pad = -1;
    missing.push(i);
    pause();
  }
}
function poll() {
  let all = pads(),
    connected = all.filter(Boolean);
  let msg = connected.length + " comandos";
  if ($("status").textContent !== msg) $("status").textContent = msg;
  for (let d of [...drivers])
    if (d.pad !== null && d.pad >= 0 && !all[d.pad]) disconnect(d.pad);
  for (let p of connected) {
    let id = p.index,
      b = p.buttons.map((v) => v.pressed),
      old = previous[id] || [],
      press = (k) => !!b[k] && !old[k];
    previous[id] = b;
    if (!b.some((v, k) => v && !old[k])) continue;
    let i = drivers.findIndex((d) => d.pad === id),
      d = drivers[i];
    if (missing.length) {
      if (!d && press(0)) {
        let j = missing.shift();
        drivers[j].pad = cars[j].pad = id;
        missing.length ? pause() : resume();
      } else if (d && press(1)) lobby();
      continue;
    }
    if (box.open) {
      if (mode === "paused" && press(9)) resume();
      else dialogInput(press);
      continue;
    }
    if (mode === "run") {
      if (d && press(9)) pause();
      else if (d && (press(4) || press(5)))
        cars[i].zoom = (cars[i].zoom + (press(4) ? 2 : 1)) % 3;
      continue;
    }
    if (!d) {
      if (press(0)) join(id);
      continue;
    }
    if (press(1)) {
      drivers.splice(i, 1);
      render();
      continue;
    }
    if (press(9) && i === 0) {
      startRace();
      continue;
    }
    if (press(2)) {
      panel("Garagem", i);
      continue;
    }
    if (press(3)) {
      panel("Corrida");
      continue;
    }
    if (press(8)) {
      panel("Opções");
      continue;
    }
    if (press(10)) {
      panel("Controlos");
      continue;
    }
    if (press(11)) {
      panel("Recordes");
      continue;
    }
    if (press(4) || press(5))
      opt.track =
        (opt.track + (press(4) ? tracks.length - 1 : 1)) % tracks.length;
    if (press(0)) d.ready = !d.ready;
    if (press(14) || press(15)) {
      d.model = (d.model + (press(14) ? 5 : 1)) % 6;
      d.ready = false;
    }
    if (press(12) || press(13)) {
      d.color = (d.color + (press(12) ? 7 : 1)) % 8;
      d.ready = false;
    }
    render();
  }
}
window.addEventListener("gamepadconnected", () => poll());
window.addEventListener("gamepaddisconnected", (e) =>
  disconnect(e.gamepad.index),
);
window.onkeydown = (e) => {
  wake();
  let k = e.code;
  if (bind && k === "Escape") {
    bind = null;
    return;
  }
  if (bind) {
    e.preventDefault();
    if (
      bindings.flat().includes(k) ||
      ["Escape", "KeyM", "KeyR", "KeyF"].includes(k)
    ) {
      e.target.textContent = "Tecla ocupada";
      return;
    }
    bindings[bind[0]][bind[1]] = k;
    save();
    panel("Teclas", bind[0]);
    return;
  }
  if (box.open) return;
  if (mode === "run") {
    e.preventDefault();
    keys[k] = true;
    if (!e.repeat && ["Escape", "KeyR"].includes(k)) pause(k === "KeyR");
  }
  if (e.repeat) return;
  if (k === "KeyM") muted = !muted;
  if (k === "KeyF") full();
};
window.onkeyup = (e) => (keys[e.code] = false);
window.onblur = () => {
  keys = {};
  if (mode === "run") pause();
};
