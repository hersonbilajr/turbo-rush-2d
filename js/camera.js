const layer = document.createElement("canvas"),
  race = $("race"),
  home = $("home"),
  box = $("box");
function scenery() {
  // Um pixel do cenário corresponde a uma unidade da física.
  // Reservar espaço para as bermas e o enquadramento das curvas exteriores.
  layer.width = Math.ceil(Math.max(...road.map(p => p.x)) + 480);
  layer.height = Math.ceil(Math.max(...road.map(p => p.y)) + 360);
  let g = layer.getContext("2d");
  rect(g, tracks[opt.track][3], 0, 0, layer.width, layer.height);
  for (let i = 0; i < 1800; i++) {
    let x = (i * 419) % layer.width,
      y = (i * i * 13) % layer.height;
    if (opt.track % 4 === 0) {
      rect(g, "#141e35", x, y, 65, 46);
      rect(g, "#344058", x - 5, y - 7, 65, 46);
      rect(g, opt.track ? "#ec51ff" : "#9ea6bc", x - 5, y - 7, 65, 4);
      rect(g, "#253045", x + 8, y, 25, 21);
    } else if (opt.track === 3) {
      circle(g, x, y, 31, "#113733");
      circle(g, x - 6, y - 6, 24, "#398653");
      circle(g, x - 11, y - 12, 14, "#64a352");
    } else rect(g, "#fffffe38", x, y, 38, 4);
  }
  line(g, road, "#172033", 245);
  line(g, road, "#d1dae6", 233);
  line(g, road, opt.track === 4 ? "#7243bf" : "#627175", 222);
  line(g, road, "white", 197);
  g.setLineDash([24, 24]);
  line(g, road, "#f85048", 198);
  g.setLineDash([]);
  line(g, road, "#262a35", 178);
  line(g, road, "#393e49", 166);
  g.setLineDash([30, 30]);
  line(g, road, "#ffffff67", 3);
  g.setLineDash([]);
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
  let col = colours[c.color],
    m = c.model,
    w = [15, 16, 14, 15, 17, 10][m];
  if (c.shield > 0) circle(g, 0, 0, 39, "#52eaff66");
  if (c.fire) {
    rect(g, "#25bfff", -51, -6, 28, 12);
    rect(g, "white", -42, -3, 19, 6);
  }
  rect(g, "#090b1666", -28, -w + 3, 61, w * 2);
  for (let x of [-21, 12])
    for (let y of [-18, 11]) rect(g, "#101321", x, y, 12, 7);
  rect(g, col, -27, -w, 50, w * 2);
  rect(g, col, 23, 3 - w, 5, 2 * w - 6);
  rect(g, "#ffffff59", -24, -w, 46, 2);
  rect(g, "#0003", -26, w - 4, 48, 4);
  rect(g, "#171b2b", -15, -w + 3, 29, w * 2 - 6);
  rect(g, "#58829e", 6, -w + 5, 6, w * 2 - 10);
  rect(g, col, -9, 4 - w, 13, w * 2 - 8);
  rect(g, "#ffffff89", -8, 4 - w, 11, 2);
  for (let y of [2 - w, w - 7]) {
    rect(g, "#fffad3", 23, y, 4, 5);
    rect(g, "#fc303d", -27, y, 4, 5);
  }
  if (m === 4) rect(g, "#282e40", -24, -11, 14, 22);
  if (m % 2 === 0 || m === 5) rect(g, "#121628", -26, -w - 2, 4, w * 2 + 4);
  if (m === 1 || m === 3) rect(g, "white", 14, -2, 13, 4);
  if (m === 5) rect(g, col, 25, -16, 4, 32);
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
