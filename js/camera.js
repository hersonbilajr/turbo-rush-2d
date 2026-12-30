const layer = document.createElement("canvas"),
  race = $("race"),
  home = $("home"),
  box = $("box");
// Cada pista tem uma semente fixa. O cenário é desenhado uma vez por corrida.
function terrain(g) {
  const t = opt.track,
    W = layer.width,
    H = layer.height,
    night = t === 4 || t === 9;
  let seed = 55231 + t;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = (a) => a[Math.floor(rand() * a.length)];
  function palm(x, y, r) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    g.rotate(rand() * 3);
    for (let i = 0; i < 9; i++) {
      g.rotate(0.698);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(21, -19, 48, 7);
      g.quadraticCurveTo(25, 6, 0, 0);
      g.fillStyle = ["#167362", "#238655", "#68ad47"][i % 3];
      g.fill();
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(37, 1);
      g.strokeStyle = "#ccde6c90";
      g.lineWidth = 1.5;
      g.stroke();
    }
    circle(g, 0, 0, 5, "#dcca57");
    g.restore();
  }
  function rock(x, y, r) {
    g.save();
    g.translate(x, y);
    g.rotate(rand());
    g.scale(r, r);
    const shades =
      t === 6
        ? ["#293e48", "#57616a", "#93a6a1"]
        : ["#9c4a38", "#c66b42", "#f99e5e"];
    for (let j = 0; j < 3; j++) {
      g.fillStyle = shades[j];
      g.beginPath();
      g.moveTo(-22, -14);
      g.lineTo(-4, -28);
      g.lineTo(25, -14);
      g.lineTo(19, 16 - j * 8);
      g.lineTo(-6, 24 - j * 12);
      g.lineTo(-27, 10 - j * 7);
      g.fill();
      g.translate(-2, -3);
    }
    g.restore();
  }
  rect(g, tracks[t][3], 0, 0, W, H);
  if ([1, 5, 7, 9].includes(t)) {
    for (let i = 0; i < 5500; i++) {
      let x = rand() * W,
        y = rand() * H;
      rect(
        g,
        pick(["#a3fff433", "#daffff38", "#001f5526"]),
        x,
        y,
        rand() * 45 + 6,
        rand() * 3 + 1,
      );
    }
    if (t === 7) {
      line(g, road, "#37404a", 490);
      line(g, road, "#efc34b", 473);
      line(g, road, "#89919a", 465);
      for (let j = 0; j < road.length; j += 5) {
        g.save();
        g.translate(at(j).x, at(j).y);
        g.rotate(angle(j));
        for (let side of [-1, 1]) {
          let y = side * 177;
          rect(g, "#171b2688", -30, y - 10, 74, 35);
          rect(
            g,
            pick(["#d34f3e", "#176590", "#ffb632", "#3c877c"]),
            -35,
            y - 16,
            70,
            32,
          );
          for (let x = -31; x < 34; x += 5)
            rect(g, "#060d273b", x, y - 14, 2, 28);
          rect(g, "#ffffff75", -35, y - 16, 70, 3);
        }
        g.restore();
      }
    } else {
      let sand = t === 9 ? "#38477d" : "#ffe29c";
      for (let [w, col] of [
        [448, t === 9 ? "#1b3262" : "#19baba"],
        [392, t === 9 ? "#385091" : "#70ebd3"],
        [360, "#ffffffa8"],
        [348, sand],
      ])
        line(g, road, col, w);
      for (let j = 0; j < road.length; j += 3) {
        let a = angle(j) + Math.PI / 2,
          r = (rand() < 0.5 ? -1 : 1) * (133 + rand() * 27);
        let x = at(j).x + r * Math.cos(a),
          y = at(j).y + r * Math.sin(a);
        circle(g, x + 8, y + 10, 26, "#09233944");
        if (t === 1 && j % 2) {
          circle(g, x, y, 24, "#fff");
          for (let k = 0; k < 8; k += 2) {
            g.fillStyle = "#ff5354";
            g.beginPath();
            g.moveTo(x, y);
            g.arc(x, y, 24, (k * tau) / 8, ((k + 1) * tau) / 8);
            g.fill();
          }
        } else palm(x, y, 0.6 + rand() * 0.37);
      }
      if (t === 5)
        for (let i = 0; i < 80; i++) {
          let x = rand() * W,
            y = rand() * H;
          circle(g, x, y, 56, "#2dcaba");
          circle(g, x, y, 44, "#a8f5de");
          circle(g, x, y, 39, sand);
          palm(x, y, 0.84);
        }
    }
  } else if (t === 0 || t === 4) {
    for (let x = 0; x < W; x += 155)
      for (let y = 0; y < H; y += 127) {
        let w = 76 + rand() * 52,
          h = 60 + rand() * 43;
        let edge = night ? pick(["#ed51ff", "#3ceaff", "#845aff"]) : "#e2d6c1";
        rect(g, "#0e162b88", x + 15, y + 19, w, h);
        rect(g, night ? "#100e35" : "#38435c", x, y, w, h);
        rect(g, edge, x, y, w, 4);
        rect(g, edge, x, y, 4, h);
        rect(g, night ? "#363562" : "#78869b", x + 7, y + 7, w - 14, h - 14);
        for (let j = 10; j < w - 9; j += 12)
          rect(g, edge, x + j, y + h - 5, 7, 3);
        for (let j = 0; j < 2; j++) {
          rect(g, "#27304b", x + 17 + j * 28, y + 19, 25, 26);
          circle(g, x + 28 + j * 28, y + 30, 9, "#58657a");
          circle(g, x + 28 + j * 28, y + 30, 5, "#252e48");
        }
        if (!night) palm(x + 135, y + 105, 0.8);
      }
  } else {
    for (let j = 0; j < 1900; j++) {
      let x = rand() * W,
        y = rand() * H,
        r = 0.5 + rand() * 1.4;
      if (t === 3 || t === 6) {
        if (t === 6 && rand() < 0.54) {
          rock(x, y, r);
          continue;
        }
        circle(g, x + 7, y + 12, r * 26, "#0c283ca0");
        for (let k = 0; k < 4; k++)
          circle(
            g,
            x - k * 2,
            y - k * 3,
            r * (27 - 5 * k),
            ["#133f42", "#1a594c", "#388358", "#75ad56"][k],
          );
      } else {
        g.strokeStyle = "#ffdc8766";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, 40 * r, 0.4, 1.9);
        g.stroke();
        if (t === 8 && rand() < 0.13) palm(x, y, r * 0.7);
        else if (rand() < 0.21) rock(x, y, r);
      }
    }
    if (t === 8) {
      line(g, road, "#57bdd1", 386);
      line(g, road, "#9be9d9", 345);
      line(g, road, "#ffdf91", 286);
    }
  }
  const neon = t === 9 ? "#41edff" : "#ef51ff";
  if (night) {
    g.shadowColor = neon;
    g.shadowBlur = 18;
  }
  line(g, road, night ? neon : "#182431", 248);
  g.shadowBlur = 0;
  line(g, road, night ? "#151738" : "#dce4df", 239);
  line(g, road, night ? "#403479" : "#586570", 229);
  line(g, road, night ? "#191839" : "#f7f3dc", 202);
  g.setLineDash([25, 25]);
  line(g, road, night ? neon : "#ed4841", 202);
  g.setLineDash([]);
  line(g, road, "#111727", 178);
  line(g, road, "#ffffffdd", 170);
  line(g, road, night ? "#20223c" : "#424753", 164);
  line(g, road, "#00000022", 130);
  line(g, road, "#ffffff0b", 102);
  line(g, road, "#00000016", 74);
  line(g, road, "#ffffff0c", 50);
  // Textura do asfalto partilhada por todas as câmaras
  if (opt.quality > 0) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 160;
    const tg = tile.getContext("2d");
    for (let j = 0; j < 1900; j++)
      rect(
        tg,
        rand() > 0.5 ? "#ffffff12" : "#04051818",
        rand() * 160,
        rand() * 160,
        1 + rand() * 2,
        1.5,
      );
    line(g, road, g.createPattern(tile, "repeat"), 163);
  }
  g.setLineDash([34, 26]);
  line(g, road, "#f4f4ed96", 3);
  g.setLineDash([]);
  for (let j = 0; j < road.length; j += 10) {
    g.save();
    g.translate(at(j).x, at(j).y);
    g.rotate(angle(j));
    for (let side of [-1, 1]) {
      let y = side * 112;
      // Não desenhar placas sobre a faixa interior de uma curva.
      if (
        [-18, 0, 18].some((x) => {
          const a = angle(j);
          return (
            near({
              x: at(j).x + x * Math.cos(a) - y * Math.sin(a),
              y: at(j).y + x * Math.sin(a) + y * Math.cos(a),
            })[1] < 105
          );
        })
      )
        continue;
      rect(g, "#171d29", -18, y - 6, 36, 12);
      for (let x of [-12, -3, 6]) {
        g.beginPath();
        g.moveTo(x, y - 5);
        g.lineTo(x + 5, y);
        g.lineTo(x, y + 5);
        g.lineWidth = 3;
        g.strokeStyle = night ? neon : "#dafe46";
        g.stroke();
      }
    }
    g.restore();
  }
}
function scenery() {
  // Um pixel do cenário corresponde a uma unidade da física.
  // Reservar espaço para as bermas e o enquadramento das curvas exteriores.
  layer.width = Math.ceil(Math.max(...road.map((p) => p.x)) + 480);
  layer.height = Math.ceil(Math.max(...road.map((p) => p.y)) + 360);
  let g = layer.getContext("2d");
  terrain(g);
  for (let j = 0; j < road.length; j += 15) {
    g.save();
    g.translate(at(j).x, at(j).y);
    g.rotate(angle(j));
    g.fillStyle = "#ceff43";
    g.font = "bold 30px Arial";
    g.fillText("»", -10, -63);
    g.restore();
  }
  g.save();
  g.translate(at(0).x, at(0).y);
  g.rotate(angle(0));
  for (let i = 0; i < 3; i++)
    for (let j = -9; j < 9; j++)
      rect(g, (i + j) % 2 ? "white" : "#111", i * 10, j * 10, 10, 10);
  g.restore();
  for (let h of holes) {
    circle(g, h.x, h.y, 16, "#161923");
    circle(g, h.x, h.y, 11, "#ff932a");
    circle(g, h.x, h.y, 6, "#20232d");
  }
}
function car(g, c) {
  g.save();
  g.translate(c.x, c.y);
  g.rotate(c.a);
  const paint = colours[c.color],
    m = c.model,
    w = [15, 16, 14, 15, 17, 9][m];
  function shape(fill, d) {
    g.fillStyle = fill;
    g.fill(new Path2D(d));
  }
  if (c.shield > 0) {
    circle(g, 0, 0, 39, "#52eaff44");
    g.strokeStyle = "#81faff";
    g.lineWidth = 2;
    g.stroke();
  }
  if ((opt.track === 4 || opt.track === 9) && mode === "run") {
    let beam = g.createLinearGradient(25, 0, 152, 0);
    beam.addColorStop(0, "#cceeff70");
    beam.addColorStop(1, "#d1eeff00");
    shape(beam, "M24 -12 L150 -48 L150 48 L24 12Z");
  }
  if (c.fire) {
    let length = 47 + 7 * Math.sin(clock * 39);
    for (let y of [-6, 6]) {
      g.save();
      g.translate(0, y);
      shape("#3279ff", `M-25 -5 L-${length} 0 L-25 5Z`);
      shape("#5dfaff", "M-25 -4L-45 0L-25 4Z");
      shape("white", "M-25 -2L-36 0L-25 2Z");
      g.restore();
    }
  }
  g.save();
  const lift = c.lift || 0;
  g.translate(3 + lift * 0.025, 4 + lift * 0.035);
  g.fillStyle = "#080e1a99";
  g.beginPath();
  g.roundRect(-28, -w, 58, w * 2, 7);
  g.fill();
  g.restore();
  for (let x of [-21, 12])
    for (let y of [-18, 11]) {
      g.save();
      g.translate(x + 6, y + 3.5);
      if (x > 0) g.rotate((c.steering || 0) * 0.42);
      g.translate(-x - 6, -y - 3.5);
      rect(g, "#101321", x, y, 12, 7);
      rect(g, "#363c47", x + 1, y + 1, 10, 1);
      g.restore();
    }
  g.save();
  // As rodas mantêm o contacto com o solo enquanto a carroçaria inclina.
  const pitch = c.pitch || 0,
    roll = c.roll || 0;
  g.translate(-pitch * 0.065, -roll * 0.06);
  g.scale(1 + lift * 0.0008, ((1 + lift * 0.0008) * w) / 15);
  g.transform(1, roll * 0.0006, pitch * 0.0006, 1, 0, 0);
  let hull =
    m === 5
      ? "M-26 -8L-17 -8L-12 -15H6L12 -6L27 -4V4L12 6L6 15H-12L-17 8H-26Z"
      : m === 4
        ? "M-27 -15H20Q28 -15 28 -9V9Q28 15 20 15H-27Z"
        : "M-27 -10Q-27 -15 -21 -15L-12 -15L-5 -13L14 -15Q26 -15 28 -7V7Q26 15 14 15L-5 13L-12 15H-21Q-27 15 -27 10Z";
  shape(paint, hull);
  let gloss = g.createLinearGradient(0, -15, 0, 15);
  for (let [a, b] of [
    [0, "#ffffff99"],
    [0.14, "#fff1"],
    [0.29, "#0001"],
    [0.74, "#0000"],
    [0.95, "#10112380"],
    [1, "#fff6"],
  ])
    gloss.addColorStop(a, b);
  shape(gloss, hull);
  if (m === 1 || m === 3)
    for (let y of [-5, 1]) rect(g, "#fff9dc", -26, y, 52, 4);
  shape("#101b2a", "M-19 -8L-8 -12H7L15 -9Q18 0 15 9L7 12H-8L-19 8Z");
  shape("#3c657c", "M6 -10L14 -8Q17 0 14 8L6 10Q9 0 6 -10");
  shape("#bfe9ff88", "M7 -9L14 -8L9 5Z");
  shape("#55758a", "M-16 -7L-10 -9V9L-16 7Z");
  rect(g, paint, -9, -9, 15, 18);
  rect(g, "#fff6", -8, -9, 13, 1.5);
  if (m === 4) {
    rect(g, "#162131", -25, -12, 21, 24);
    for (let y = -9; y < 12; y += 4) rect(g, "#344154", -23, y, 17, 2);
  }
  if (m === 5) {
    rect(g, paint, 24, -23, 5, 46);
    circle(g, -1, 0, 6, "#101625");
    circle(g, 0, 0, 4, "#fcdf48");
  }
  for (let side of [-1, 1]) {
    g.save();
    g.scale(1, side);
    shape("#0b1221", "M17 9L25 6L22 12L17 12Z");
    shape("#fffcd8", "M19 11L25 7L23 11Z");
    rect(g, "#530c1c", -27, 4, 4, 8);
    if (c.braking) {
      g.shadowColor = "#ff2516";
      g.shadowBlur = 9;
    }
    rect(g, c.braking ? "#fff4ab" : "#ff3757", -27, 5, c.braking ? 3 : 2, 6);
    g.shadowBlur = 0;
    rect(g, paint, 4, 13, 4, 4);
    if (m !== 5) rect(g, "#111a27aa", 18, 4, 5, 1.4);
    g.restore();
  }
  if (m === 0 || m === 2 || m === 5) {
    rect(g, "#111627", -27, -17, 4, 34);
    rect(g, "#677482", -26, -16, 1, 32);
  }
  g.restore();
  g.restore();
}
function resize() {
  let q = [0.65, 0.85, 1][opt.quality];
  race.width = innerWidth * q;
  race.height = innerHeight * q;
}
function draw() {
  let g = ctx("race"),
    n = drivers.length,
    W = race.width,
    H = race.height,
    w = W / (n > 2 || (n === 2 && !opt.split) ? 2 : 1),
    h = H / (n > 2 || (n === 2 && opt.split) ? 2 : 1);
  rect(g, "#090e18", 0, 0, W, H);
  cars.slice(0, n).forEach((c, i) => {
    let x = n === 3 && i === 2 ? w / 2 : (i % (W / w)) * w,
      y = Math.floor(i / (W / w)) * h;
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(2, 2, w - 4, h - 4);
    g.clip();
    let z = Math.min(w / 580, h / 420) * [0.8, 1, 1.35][c.zoom];
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(z, z);
    g.translate(-c.x, -c.y);
    rect(
      g,
      tracks[opt.track][3],
      c.x - w / z,
      c.y - h / z,
      (2 * w) / z,
      (2 * h) / z,
    );
    g.drawImage(layer, 0, 0);
    for (let o of marks)
      circle(g, o.x, o.y, o.oil ? 21 : 11, o.oil ? "#11132b" : "#ddd8");
    for (let o of items)
      if (o.cool <= 0) {
        circle(g, o.x, o.y, 17, "#ceff43");
        g.fillStyle = "#111";
        g.font = "bold 23px Arial";
        g.fillText("?", o.x - 7, o.y + 8);
      }
    for (let v of cars) if (!v.done || v === c) car(g, v);
    circle(g, c.x, c.y - 34, 6, colours[c.color]);
    g.restore();
    let s = Math.min(w / 460, h / 275, 1.35);
    g.scale(s, s);
    let a = w / s,
      b = h / s;
    function label(v, x, y, size = 15, col = "white") {
      g.font = "italic 900 " + size + "px Arial";
      g.fillStyle = col;
      g.fillText(v, x, y);
    }
    rect(g, "#101322ec", 12, 12, 188, 57);
    rect(g, colours[c.color], 12, 12, 5, 57);
    label("P" + (i + 1) + "  " + c.name, 25, 35, 16, colours[c.color]);
    label(
      order().indexOf(c) +
        1 +
        "º    VOLTA " +
        (c.lap + !c.done) +
        "/" +
        (opt.kind === 3 ? "∞" : opt.laps),
      25,
      57,
    );
    rect(g, "#101322ec", a - 110, 12, 98, 34);
    label(Math.max(0, c.done || clock).toFixed(2) + " s", a - 100, 35);
    rect(g, "#101322ec", 12, b - 67, 155, 55);
    label(Math.round(Math.abs(c.v) * 0.34) + " km/h", 23, b - 40, 20);
    rect(g, "#53576a", 23, b - 31, 130, 7);
    rect(g, "#ceff43", 23, b - 31, c.nitro * 1.3, 7);
    if (c.item) label(c.item, 23, b - 76, 18, "#ceff43");
    g.save();
    g.translate(a - 140, b - 105);
    g.scale(0.0345, 0.0345);
    line(g, road, "#131427", 175);
    line(g, road, "white", 85);
    for (let v of cars)
      circle(g, v.x, v.y, v === c ? 155 : 110, colours[v.color]);
    g.restore();
    if (clock < 0.8 || c.done) {
      g.textAlign = "center";
      g.shadowBlur = 9;
      g.shadowColor = "#111";
      label(
        c.done ? "META" : clock < 0 ? Math.ceil(-clock) : "GO!",
        a / 2,
        b / 2,
        54,
        "#ceff43",
      );
    }
    g.restore();
  });
}
