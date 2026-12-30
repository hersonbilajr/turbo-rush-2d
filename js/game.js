const colours = [
  "#ff504e",
  "#44a7ff",
  "#52e599",
  "#ffcc38",
  "#d98dff",
  "#ff80bf",
  "#ebf7ff",
  "#ff8c41",
];
const models = [
  "Desportivo",
  "Muscle Car",
  "Superdesportivo",
  "Rally",
  "Pickup",
  "Fórmula",
];
// velocidade, aceleração, direcção, aderência, travagem, nitro
const stats = [
  [510, 265, 3.5, 8, 440, 170],
  [535, 240, 3, 6, 400, 190],
  [565, 254, 3.1, 7, 470, 175],
  [495, 295, 3.9, 9, 485, 165],
  [470, 250, 3.2, 8, 390, 200],
  [580, 300, 4, 10, 500, 140],
];
let road,
  cars = [],
  clock,
  items,
  holes,
  marks,
  mode = "home",
  scores = {},
  drivers = [],
  missing = [],
  muted = false;
const at = (j) => road[(j + road.length) % road.length],
  angle = (j) => Math.atan2(at(j + 1).y - at(j).y, at(j + 1).x - at(j).x);
function near(c) {
  let best = Infinity,
    k = 0;
  for (let i = 0; i < road.length; i++) {
    let p = road[i],
      d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
    if (d < best) {
      best = d;
      k = i;
    }
  }
  return [k, Math.sqrt(best)];
}
// Ajustes de condução para todos os pilotos, incluindo a IA.
const pace = 0.72;
// Frequência natural (Hz), razão de amortecimento e curso útil (mm).
// Ordem dos modelos definida em models.
const setups = [
  [1.95, 0.64, 82],
  [1.55, 0.56, 105],
  [2.35, 0.71, 65],
  [1.65, 0.72, 136],
  [1.32, 0.55, 150],
  [3.1, 0.78, 48],
];
function resetSuspension(c) {
  c.wheels = Array.from({ length: 4 }, () => ({ height: 0, speed: 0 }));
  c.roll = c.pitch = c.lift = c.steering = c.lastSpeed = 0;
  c.traction = 1;
  c.braking = false;
}
// Modelo simplificado de um quarto de carro em cada roda. O deslocamento
// vertical da carroçaria é medido em mm, a partir do equilíbrio estático.
function suspension(c, j, dt, yaw) {
  const [hz, damping, travel] = setups[c.model],
    omega = 2 * Math.PI * hz;
  const acceleration = clamp((c.v - c.lastSpeed) / dt / 350, -1, 1);
  c.lastSpeed = c.v;
  const lateral = clamp((yaw * c.v) / 590, -1, 1);
  const tangent = angle(j),
    p = at(j);
  const offset =
    (c.y - p.y) * Math.cos(tangent) - (c.x - p.x) * Math.sin(tangent);
  const relative = c.a - tangent;
  let roll = 0,
    pitch = 0,
    lift = 0,
    unload = 0;
  for (let i = 0; i < 4; i++) {
    const wheel = c.wheels[i],
      axle = i < 2 ? -1 : 1,
      side = i % 2 ? 1 : -1;
    const edge = Math.abs(
      offset + axle * 16 * Math.sin(relative) + side * 14 * Math.cos(relative),
    );
    const x = c.x + axle * 16 * Math.cos(c.a) - side * 14 * Math.sin(c.a);
    const y = c.y + axle * 16 * Math.sin(c.a) + side * 14 * Math.cos(c.a);
    // O relevo depende da posição da roda, logo não oscila com o carro parado.
    const roughness = clamp((edge - 82) / 7, 0, 1);
    const ground =
      roughness * (23 + 10 * Math.sin(0.18 * x) + 9 * Math.sin(0.22 * y));
    const target =
      ground + travel * (0.31 * acceleration * axle + 0.43 * lateral * side);
    const force =
      omega * omega * (target - wheel.height) -
      2 * damping * omega * wheel.speed;
    wheel.speed += force * dt;
    wheel.height += wheel.speed * dt;
    if (Math.abs(wheel.height - ground) > travel) {
      wheel.height = ground + Math.sign(wheel.height - ground) * travel;
      wheel.speed = 0;
    }
    lift += wheel.height;
    roll += wheel.height * side;
    pitch += wheel.height * axle;
    unload +=
      roughness * 0.09 + Math.min(0.16, (Math.abs(force) / 9800) * 0.35);
  }
  c.roll = roll / 4;
  c.pitch = pitch / 4;
  c.lift = lift / 4;
  c.traction = clamp(1 - unload / 4 - Math.abs(c.roll) * 0.0015, 0.72, 1);
}

function place(c, j, offset = 0) {
  resetSuspension(c);
  c.a = angle(j);
  c.x = at(j).x - Math.sin(c.a) * offset;
  c.y = at(j).y + Math.cos(c.a) * offset;
  c.v = c.slide = c.spin = c.stuck = 0;
  c.safe = 1.3;
  c.heading = c.a;
}
function startRace(next = false) {
  if (typeof next != "boolean") next = false;
  if (!drivers.length) join();
  if (drivers.some((d) => !d.ready)) {
    $("hint").textContent =
      "Cada piloto deve entrar e confirmar que está pronto.";
    return;
  }
  if (!next) scores = {};
  box.close();
  home.hidden = true;
  race.hidden = false;
  clock = -3;
  mode = "run";
  missing = [];
  marks = [];
  road = pathFor(opt.track);
  items = [];
  holes = [];
  let solo = opt.kind >= 2;
  if (opt.power && !solo)
    for (let j = 35; j < road.length; j += 55)
      items.push({ ...at(j), cool: 0 });
  for (let j = 66; j < road.length - 16; j += 97)
    holes.push({
      x: at(j).x - 79 * Math.sin(angle(j)),
      y: at(j).y + 79 * Math.cos(angle(j)),
    });
  cars = Array.from(
    { length: drivers.length + (solo ? 0 : opt.ai) },
    (_, i) => {
      let d = drivers[i] || {
        name: "CPU " + (i + 1),
        model: i % 6,
        color: i,
        bot: true,
      };
      let c = {
        ...d,
        id: i,
        progress: -1,
        nitro: 100,
        max: 0,
        last: 0,
        best: Infinity,
        shield: 0,
        boost: 0,
        zoom: 1,
        lap: 0,
        split: [],
        trail: 0,
      };
      place(c, road.length - 2 - 4 * Math.floor(i / 2), i % 2 ? 42 : -42);
      c.progress = near(c)[0] - road.length;
      return c;
    },
  );
  scenery();
  resize();
  wake();
}
function order() {
  return [...cars].sort(
    (a, b) =>
      (a.done || Infinity) - (b.done || Infinity) || b.progress - a.progress,
  );
}
function ai(c, j) {
  let lane = ((c.id % 3) - 1) * 37;
  for (let b of cars)
    if (b !== c && dist(c, b) < 109 && b.progress > c.progress)
      lane =
        Math.sin(c.a) * (b.x - c.x) - Math.cos(c.a) * (b.y - c.y) > 0
          ? 55
          : -55;
  let t = j + 5,
    p = at(t),
    a = angle(t);
  let err =
    Math.atan2(p.y + lane * Math.cos(a) - c.y, p.x - lane * Math.sin(a) - c.x) -
    c.a;
  err = Math.atan2(Math.sin(err), Math.cos(err));
  let limit =
    (pace * [285, 365, 455][opt.level]) /
    (1 + Math.abs(err) * 1.5 + Math.abs(Math.sin(angle(j + 9) - a)) * 0.42);
  return [
    +(c.v < limit),
    +(c.v > limit + 18),
    clamp(err * 2.9, -1, 1),
    Math.abs(err) < 0.09 && opt.level > 0,
    false,
    true,
  ];
}
function tick(dt) {
  let old = clock;
  clock += dt;
  if (Math.floor(old) != Math.floor(clock) && clock < 1)
    tone(clock < 0 ? 430 : 890, 0.17);
  if (clock < 0) return;
  items.forEach((o) => (o.cool -= dt));
  marks = marks.filter((m) => (m.life -= dt) > 0);
  for (let c of cars) {
    if (c.done) continue;
    let [j, d] = near(c),
      n = road.length,
      delta = ((j - (c.progress % n) + n * 1.5) % n) - n / 2;
    if (Math.abs(delta) > 6) {
      place(c, c.progress);
      continue;
    }
    c.progress += delta;
    if (c.progress >= (c.lap + 1) * n) {
      c.lap++;
      let time = clock - c.last;
      c.best = Math.min(time, c.best);
      c.last = clock;
      if (!c.bot) {
        let key = opt.track + "-" + opt.kind + "-v4";
        records[key] = Math.min(records[key] || Infinity, time);
        save();
        tone(1050, 0.18);
      }
      if (c.lap >= opt.laps && opt.kind !== 3) {
        c.done = clock;
        continue;
      }
    }
    let [gas, brake, turn, nitro, drift, use, reset] = c.bot
      ? ai(c, j)
      : input(c);
    let [top, acc, steer, grip, stop, extra] = stats[c.model];
    c.safe -= dt;
    c.spin -= dt;
    c.shield -= dt;
    c.boost -= dt;
    if ((reset && c.safe < 0) || c.stuck > 4) {
      place(c, j);
      continue;
    }
    if (use && c.item) {
      switch (c.item) {
        case "Óleo":
          marks.push({ ...at(j - 3), oil: true, life: 8 });
          break;
        case "Escudo":
          c.shield = 5;
          break;
        case "Nitro":
          c.nitro = 100;
          break;
        case "Controlo":
          c.spin = 0;
          c.a = angle(j);
          c.heading = c.a;
          break;
        default:
          c.boost = 3;
      }
      c.item = null;
      tone(720, 0.1);
    }
    for (let o of items)
      if (o.cool <= 0 && !c.item && dist(c, o) < 34) {
        o.cool = 6;
        c.item = ["Óleo", "Escudo", "Nitro", "Controlo", "Turbo"][
          Math.floor(Math.random() * 5)
        ];
      }
    if (
      c.shield <= 0 &&
      c.safe <= 0 &&
      marks.some((m) => m.oil && dist(c, m) < 24)
    ) {
      c.spin = 0.6;
      c.safe = 1.5;
    }
    c.fire = (nitro && c.nitro > 0 && gas > 0) || c.boost > 0;
    c.nitro = clamp(c.nitro + dt * (c.fire ? -34 : nitro ? 0 : 13), 0, 100);
    c.v +=
      (gas * 0.62 * c.traction * (acc + (c.fire ? 230 : 0)) -
        brake * c.traction * (c.v > 0 ? stop * 0.82 : 105) -
        c.v * (0.22 + (drift ? 0.8 : 0) + (d > 86 ? 2 : 0))) *
      dt;
    if (!gas && !brake)
      c.v = Math.sign(c.v) * Math.max(0, Math.abs(c.v) - dt * 65);
    c.v = clamp(
      c.v,
      -145 * pace,
      Math.max(pace * (top + (c.fire ? extra : 0)), c.v - 420 * dt),
    );
    c.braking = (brake > 0 && c.v > 0) || drift;
    c.steering += (turn - c.steering) * Math.min(1, dt * (c.bot ? 22 : 13));
    const beforeHeading = c.heading;
    c.a +=
      dt *
      (c.spin > 0
        ? 7
        : c.steering *
          steer *
          0.78 *
          clamp(c.v / 110, -1, 1) *
          (drift ? 1.29 : 1));
    c.heading +=
      (c.a - c.heading) * Math.min(1, dt * c.traction * (drift ? 3 : grip));
    suspension(c, j, dt, (c.heading - beforeHeading) / dt);
    c.x += dt * c.v * Math.cos(c.heading);
    c.y += dt * c.v * Math.sin(c.heading);
    if (d > 105) {
      c.x = at(j).x + ((c.x - at(j).x) * 103) / d;
      c.y = at(j).y + ((c.y - at(j).y) * 103) / d;
      c.v *= 0.74;
      hit(c);
    }
    for (let h of holes)
      if (dist(c, h) < 31 && c.shield <= 0) {
        let a = Math.atan2(c.y - h.y, c.x - h.x);
        c.x = h.x + 32 * Math.cos(a);
        c.y = h.y + 32 * Math.sin(a);
        c.v *= 0.45;
        hit(c);
      }
    c.stuck = (gas || c.bot) && Math.abs(c.v) < 55 ? c.stuck + dt : 0;
    c.max = Math.max(c.max, Math.abs(c.v));
    if (drift && Math.abs(c.v) > 90 && (c.trail -= dt) < 0) {
      marks.push({ x: c.x, y: c.y, life: 1 });
      c.trail = 0.046;
      if (!c.bot) tone(90, 0.04);
    }
  }
  if (opt.collide)
    for (let a of cars)
      for (let b of cars)
        if (
          a.id < b.id &&
          !a.done &&
          !b.done &&
          a.safe <= 0 &&
          b.safe <= 0 &&
          dist(a, b) < 39
        ) {
          let t = Math.atan2(a.y - b.y, a.x - b.x),
            k = (40 - dist(a, b)) / 2;
          for (let c of [a, b]) {
            c.x += Math.cos(t) * k;
            c.y += Math.sin(t) * k;
            k = -k;
            if (c.shield <= 0) {
              c.v *= 0.85;
              hit(c);
            }
          }
        }
  if (cars.filter((c) => !c.bot).every((c) => c.done)) finish();
}
function hit(c) {
  if (c.bot || clock - c.hit < 0.35) return;
  c.hit = clock;
  tone(64, 0.14);
  pads()
    [c.pad]?.vibrationActuator?.playEffect?.("dual-rumble", {
      duration: 110,
      strongMagnitude: 0.6,
      weakMagnitude: 0.3,
    })
    ?.catch(() => {});
}
