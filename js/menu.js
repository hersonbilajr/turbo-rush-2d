let opt = {
    track: 0,
    kind: 0,
    ai: 1,
    level: 1,
    laps: 3,
    power: 1,
    collide: 1,
    split: 0,
    quality: 2,
    sens: 100,
    dead: 13,
    volume: 45,
    music: 25,
  },
  records = {},
  bindings = [
    "KeyW KeyS KeyA KeyD ShiftLeft Space KeyE KeyQ",
    "ArrowUp ArrowDown ArrowLeft ArrowRight Enter ControlRight Slash Period",
    "KeyI KeyK KeyJ KeyL KeyU KeyO KeyP KeyY",
    "Numpad8 Numpad5 Numpad4 Numpad6 Numpad0 Numpad1 Numpad2 Numpad3",
  ].map((s) => s.split(" "));
try {
  let r = JSON.parse(localStorage.turbo);
  Object.assign(opt, r.opt);
  records = r.records;
  bindings = r.bindings;
} catch {}
function save() {
  try {
    localStorage.turbo = JSON.stringify({ opt, records, bindings });
  } catch {}
}
const kinds = ["Corrida rápida", "Campeonato", "Contra-relógio", "Treino"],
  names = [
    "Vermelho",
    "Azul",
    "Verde",
    "Amarelo",
    "Violeta",
    "Rosa",
    "Branco",
    "Laranja",
  ];
function join(pad = null) {
  let i = drivers.length;
  if (i >= 4) return;
  let key = [0, 1, 2, 3].find((k) => !drivers.some((d) => d.key === k));
  drivers.push({
    name: "Piloto " + (i + 1),
    color: i,
    model: i,
    pad,
    key: pad === null ? key : null,
    ready: pad === null,
  });
  render();
}
function clean(s) {
  return s.replace(/[^\p{L}0-9 ._-]/gu, "").slice(0, 12);
}
function render() {
  save();
  let t = opt.track;
  panorama(t);
  $("title").textContent = tracks[t][0];
  $("tag").textContent =
    kinds[opt.kind] +
    "   /   Pista " +
    String(t + 1).padStart(2, "0") +
    "   /   " +
    (opt.kind === 3 ? "Livre" : opt.laps + " volta(s)");
  $("tracks").innerHTML = tracks
    .map(
      (_, j) =>
        `<button class="${j === t ? "on" : ""}" onclick="opt.track=${j};render()" title="${tracks[j][0]}">${String(j + 1).padStart(2, "0")}</button>`,
    )
    .join("");
  $("count").textContent = drivers.length + " / 4 pilotos";
  $("grid").innerHTML = colours
    .slice(0, 4)
    .map((_, i) => {
      let d = drivers[i],
        c = colours[d?.color ?? i];
      return (
        `<div class="slot ${d ? "" : "free"}" style="--c:${c};--shade:${c}33"><div class="row"><b>P0${i + 1}</b><span>${d ? (d.ready ? "● Pronto" : "A escolher") : "Livre"}</span></div>` +
        (d
          ? `<canvas id="car${i}" width="440" height="180"></canvas><h3>${d.name}</h3><p>${models[d.model]} · ${d.pad === null ? "Teclado " + (d.key + 1) : "Comando " + (d.pad + 1)}</p><button onclick="panel('Garagem',${i})">Garagem</button>`
          : `<div><div class="plus">+</div><p>Prime X no comando</p></div><button onclick="join()">Adicionar teclado</button>`) +
        "</div>"
      );
    })
    .join("");
  drivers.forEach((d, i) => {
    let g = ctx("car" + i);
    g.translate(220, 90);
    g.scale(4.6, 4.6);
    car(g, { ...d, x: 0, y: 0, a: -0.13 });
  });
  $("hint").textContent =
    "X para entrar ou confirmar   ·   Direccional para escolher   ·   Options para iniciar";
}
let current = "",
  edit = 0,
  bind = null;
const btn = (s, a) => `<button onclick="${a}">${s}</button>`;
function select(label, key, list, obj = "opt") {
  let v = obj === "opt" ? opt : drivers[edit];
  return `<label class="row">${label}<select onchange="${obj}.${key}=+this.value;render()">${list.map((s, i) => `<option value="${i}" ${v[key] === i ? "selected" : ""}>${s}</option>`).join("")}</select></label>`;
}
function panel(name, i = 0) {
  current = name;
  edit = i;
  bind = null;
  let body = "",
    d = drivers[i],
    yes = ["Não", "Sim"];
  if (name === "Corrida")
    body =
      select("Modo", "kind", kinds) +
      select(
        "Pista",
        "track",
        tracks.map((t) => t[0]),
      ) +
      select("Voltas", "laps", ["—", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).replace(
        'value="0"',
        'disabled value="0"',
      ) +
      select("Adversários", "ai", [0, 1, 2, 3, 4]) +
      select("Dificuldade", "level", ["Fácil", "Normal", "Difícil"]) +
      select("Itens", "power", yes) +
      select("Colisões", "collide", yes) +
      select("Dois jogadores", "split", ["Vertical", "Horizontal"]) +
      "<p>Treino e contra-relógio dispensam adversários virtuais e itens. O campeonato começa na pista escolhida e termina na última.</p>";
  if (name === "Opções")
    body =
      select("Qualidade", "quality", ["Baixa", "Média", "Alta"]) +
      [
        ["sens", "Direcção", 50, 160],
        ["dead", "Zona morta", 0, 40],
        ["volume", "Efeitos", 0, 100],
        ["music", "Música", 0, 100],
      ]
        .map(
          ([k, s, min, max]) =>
            `<label class="row">${s}<input type="range" min="${min}" max="${max}" value="${opt[k]}" oninput="opt.${k}=+this.value;this.nextSibling.textContent=this.value;save()"><output>${opt[k]}</output></label>`,
        )
        .join("");
  if (name === "Garagem")
    body =
      `<label class="row">Nome<input maxlength="12" value="${d.name}" onchange="drivers[edit].name=clean(this.value)||'Piloto';render()"></label>` +
      select("Modelo", "model", models, "drivers[edit]") +
      select("Cor", "color", names, "drivers[edit]") +
      btn("Pronto", "drivers[edit].ready=true;closePanel()") +
      btn("Sair da grelha", "drivers.splice(edit,1);closePanel()");
  if (name === "Controlos")
    body =
      "<p>R2 acelera, L2 trava e recua. Analógico esquerdo ou direccional para virar. X activa nitro, quadrado derrapa, círculo usa um item, triângulo repõe o carro. L1/R1 mudam o zoom. Options pausa.</p><p>Na grelha, usa ← → para o carro, ↑ ↓ para a cor, quadrado para a garagem, triângulo para configurar, L1/R1 para a pista e círculo para sair. Share abre as opções.</p><p>Esc pausa, R reinicia com confirmação, F alterna ecrã inteiro e M controla o som. Escolhe um teclado para editar.</p>" +
      bindings
        .map((v, k) => btn("Teclado " + (k + 1), "panel('Teclas'," + k + ")"))
        .join("");
  if (name === "Teclas")
    body = bindings[i]
      .map(
        (v, k) =>
          '<div class="row">' +
          [
            "Acelerar",
            "Travar",
            "Esquerda",
            "Direita",
            "Nitro",
            "Drift",
            "Item",
            "Repor",
          ][k] +
          btn(
            v,
            "bind=[" + i + "," + k + "];this.textContent='Prima uma tecla'",
          ) +
          "</div>",
      )
      .join("");
  if (name === "Créditos")
    body = "<p>Turbo Rush 2D · Herson Bila<br>Maputo, Moçambique · 2026</p>";
  if (name === "Recordes")
    body =
      Object.entries(records)
        .map(
          ([k, v]) =>
            "<p>" +
            tracks[k.split("-")[0]][0] +
            " · " +
            kinds[k.split("-")[1]] +
            (k.endsWith("-v4") ? "" : " (anterior)") +
            " · " +
            v.toFixed(3) +
            " s</p>",
        )
        .join("") ||
      "<p>Completa uma volta para registar o primeiro tempo.</p>";
  box.innerHTML =
    "<h2>" + name + "</h2>" + body + btn("Voltar", "closePanel()");
  box.showModal();
  box.querySelector("input,select,button").focus();
}
function closePanel() {
  box.close();
  bind = null;
  render();
}
function lobby() {
  mode = "home";
  race.hidden = true;
  home.hidden = false;
  missing = [];
  drivers = drivers.filter((d) => d.pad === null || pads()[d.pad]);
  closePanel();
}
function pause(confirm = false) {
  mode = "paused";
  box.innerHTML =
    "<h2>" +
    (missing.length
      ? "Comando desligado"
      : confirm
        ? "Reiniciar corrida?"
        : "Pausa") +
    "</h2>" +
    (missing.length
      ? "<p>P" +
        (missing[0] + 1) +
        " · Prime X num comando livre para voltar.</p>"
      : btn("Continuar", "resume()") + btn("Reiniciar", "startRace(true)")) +
    btn("Sair", "lobby()");
  box.showModal();
}
function resume() {
  if (!missing.length) {
    box.close();
    mode = "run";
  }
}
function finish() {
  mode = "end";
  tone(1150, 0.38);
  const fmt = (t) => (Number.isFinite(t) ? t.toFixed(2) : "—");
  let table = order()
    .map((c, i) => {
      scores[c.id] =
        (scores[c.id] || 0) + (c.done ? [10, 8, 6, 5, 4, 3, 2, 1][i] : 0);
      return `<tr><td>${i + 1}. ${c.name}<br>${models[c.model]}</td><td>${fmt(c.done)}</td><td>${fmt(c.best)}</td><td>${Math.round(c.max * 0.34)}</td><td>${scores[c.id]}</td></tr>`;
    })
    .join("");
  box.innerHTML =
    "<h2>Classificação</h2><table><tr><th>Piloto</th><th>Total (s)</th><th>Volta</th><th>km/h</th><th>Pts</th></tr>" +
    table +
    "</table>" +
    (opt.kind === 1 && opt.track < tracks.length - 1
      ? btn("Próxima corrida", "opt.track++;startRace(true)")
      : btn("Repetir", "startRace()")) +
    btn("Grelha e pistas", "lobby()");
  box.showModal();
}
box.oncancel = (e) => {
  e.preventDefault();
  if (mode === "home") closePanel();
  else if (mode === "paused") resume();
  else lobby();
};
const full = () =>
  (document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => {});
