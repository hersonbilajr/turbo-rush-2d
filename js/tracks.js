const $ = (id) => document.getElementById(id),
  ctx = (id) => $(id).getContext("2d"),
  tau = 2 * Math.PI,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tracks = [
  [
    "Circuito de Maputo",
    "#473576",
    "#ff895b",
    "#52636a",
    [
      [6, 2],
      [13, 2],
      [16, 4],
      [15, 8],
      [12, 10],
      [10, 7],
      [7, 7],
      [4, 10],
      [1, 8],
      [2, 3],
    ],
  ],
  [
    "Costa do Sol",
    "#1789b6",
    "#ffdc98",
    "#398d99",
    [
      [6, 2],
      [12, 2],
      [16, 6],
      [14, 10],
      [8, 10],
      [3, 9],
      [1, 6],
      [3, 2],
    ],
  ],
  [
    "Deserto",
    "#b54445",
    "#ffcf65",
    "#b97a43",
    [
      [6, 2],
      [14, 2],
      [16, 5],
      [12, 6],
      [14, 10],
      [7, 10],
      [6, 6],
      [2, 7],
      [2, 2],
    ],
  ],
  [
    "Floresta",
    "#226965",
    "#ffd58c",
    "#246046",
    [
      [6, 2],
      [11, 2],
      [15, 1],
      [16, 5],
      [12, 6],
      [11, 10],
      [7, 10],
      [7, 6],
      [2, 9],
      [1, 4],
    ],
  ],
  [
    "Cidade Neon",
    "#1a1260",
    "#db3bc3",
    "#24204c",
    [
      [6, 2],
      [14, 2],
      [16, 5],
      [14, 9],
      [11, 10],
      [9, 6],
      [5, 10],
      [1, 7],
      [3, 2],
    ],
  ],
  [
    "Ilhas de Bazaruto",
    "#127cba",
    "#91fff0",
    "#077d9c",
    [
      [5, 2],
      [10, 2],
      [14, 1.7],
      [16, 4],
      [14, 6],
      [16, 9],
      [12, 10],
      [9, 7],
      [6, 9.8],
      [2, 9],
      [1.5, 5],
      [3, 3],
    ],
  ],
  [
    "Serra da Gorongosa",
    "#443576",
    "#ffaf80",
    "#567964",
    [
      [6, 2],
      [11, 2],
      [15, 2],
      [16, 5],
      [12, 5],
      [14, 9],
      [10, 10],
      [8, 6],
      [5, 6],
      [5, 10],
      [1.5, 9],
      [2, 4],
    ],
  ],
  [
    "Porto da Beira",
    "#15365a",
    "#fc9959",
    "#274c63",
    [
      [5, 2],
      [14, 2],
      [16, 4],
      [15, 7],
      [12, 7],
      [10, 10],
      [3, 10],
      [1.5, 7],
      [7, 6],
      [6, 4.5],
      [2, 4.5],
      [2, 2],
    ],
  ],
  [
    "Dunas de Bilene",
    "#bc4777",
    "#ffe57f",
    "#e9aa66",
    [
      [6, 2],
      [12, 2],
      [16, 5],
      [13, 6],
      [15, 9],
      [10, 10],
      [9, 6],
      [6, 8],
      [3, 10],
      [1.5, 6],
      [3, 2],
    ],
  ],
  [
    "Noite em Pemba",
    "#080c39",
    "#6467eb",
    "#101833",
    [
      [6, 2],
      [11, 2],
      [15, 1.5],
      [16, 4],
      [13, 6],
      [16, 9],
      [12, 10],
      [9, 7],
      [7, 10],
      [2, 9],
      [2, 6],
      [6, 5],
      [3, 3],
    ],
  ],
];
function pathFor(i) {
  let a = tracks[i][4],
    n = a.length,
    p = [];
  for (let j = 0; j < n; j++)
    for (let k = 0; k < 40; k++) {
      let t = k / 40;
      function coord(s) {
        let [u, v, w, z] = [-1, 0, 1, 2].map((m) => a[(j + m + n) % n][s]);
        return (
          96 *
          (2 * v +
            (w - u) * t +
            (2 * u - 5 * v + 4 * w - z) * t * t +
            (3 * v - u - 3 * w + z) * t * t * t)
        );
      }
      p.push({ x: coord(0), y: coord(1) });
    }
  return p;
}
function line(g, p, color, width) {
  g.beginPath();
  for (let v of p) g.lineTo(v.x, v.y);
  g.closePath();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = "round";
  g.stroke();
}
function rect(g, c, ...r) {
  g.fillStyle = c;
  g.fillRect(...r);
}
function circle(g, x, y, r, c) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fillStyle = c;
  g.fill();
}
function panorama(i) {
  let g = ctx("art"),
    [, a, b] = tracks[i],
    sky = g.createLinearGradient(0, 0, 0, 225);
  sky.addColorStop(0, a);
  sky.addColorStop(1, b);
  rect(g, sky, 0, 0, 1440, 340);
  circle(g, 850, 141, 100, "#fff1af");
  for (let y = 100; y < 235; y += 14) rect(g, sky, 740, y, 220, (y - 87) / 16);
  for (let j = 0; j < 140; j++)
    rect(g, "#fff7df55", (j * 151) % 1440, (j * 79) % 150, 1 + (j % 3), 2);
  if ([0, 4, 7, 9].includes(i)) {
    for (let j = 0; j < 90; j++) {
      let x = j * 17,
        h = 20 + Math.abs(Math.cos(j * 0.12)) * 55 + 37 * Math.sin(j * 14);
      rect(g, "#35255288", x, 236 - h, 22, h);
      for (let k = 0; k < h - 10; k += 11)
        rect(g, "#ffdc9988", x + 4, 242 - h + k, 5, 3);
    }
    rect(g, a, 0, 236, 1440, 104);
    for (let j = 0; j < 400; j++)
      rect(
        g,
        j % 2 ? b + "88" : "#17133766",
        (j * 79) % 1440,
        236 + ((j * 53) % 105),
        8 + (j % 37),
        2,
      );
    for (let j = 0; j < 95; j++)
      rect(g, "#ffed9d88", 750 + ((j * 57) % 162), 236 + j, 12 + (j % 35), 2);
    let c = "#171632";
    for (let x of [596, 1010]) {
      rect(g, c, x, 45, 14, 205);
      rect(g, c, x - 7, 230, 28, 24);
      for (let s of [-1, 1])
        for (let d = 25; d <= 225; d += 25) {
          g.beginPath();
          g.moveTo(x + 7, 55);
          g.lineTo(x + s * d, 200);
          g.strokeStyle = c;
          g.lineWidth = 2;
          g.stroke();
        }
    }
    rect(g, c, 0, 199, 1440, 13);
    rect(g, "#ffc284", 0, 199, 1440, 2);
    for (let j = 0; j < 1440; j += 44) {
      rect(g, c, j, 186, 2, 14);
      rect(g, "#fff8bd", j, 185, 5, 3);
    }
  } else {
    for (let n = 0; n < 3; n++) {
      g.beginPath();
      g.moveTo(0, 340);
      for (let x = 0; x <= 1440; x += 8) {
        let h =
          Math.sin(x / 126 + i + n * 2) * 47 +
          Math.sin(x / 49 + n) * 16 +
          Math.sin(x / 27) * 6;
        g.lineTo(x, 185 + n * 48 + h * ([1, 5].includes(i) ? 0.27 : 1));
      }
      g.lineTo(1440, 340);
      g.fillStyle = [a + "88", a, "#1a2142"][n];
      g.fill();
    }
    if ([1, 5, 8].includes(i)) {
      rect(g, a, 0, 235, 1440, 105);
      for (let j = 0; j < 190; j++)
        rect(
          g,
          "#ffffff50",
          (j * 317) % 1440,
          235 + ((j * 53) % 104),
          10 + (j % 43),
          2,
        );
      for (let x of [660, 998, 1050]) {
        g.save();
        g.translate(x, 328);
        g.rotate(x === 998 ? 0.19 : -0.18);
        rect(g, "#151b37", 0, -162, 10, 170);
        for (let j = 0; j < 9; j++) {
          g.save();
          g.translate(4, -160);
          g.rotate(j * 0.69);
          g.fillStyle = "#151b37";
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(38, -23, 79, 19);
          g.quadraticCurveTo(35, 2, 0, 0);
          g.fill();
          g.restore();
        }
        g.restore();
      }
    }
  }
  let c2 = "#171632";
  for (let x = 0; x < 1440; x += 5)
    rect(g, c2, x, 335 - 35 * Math.cos(x / 89) - 10 * Math.sin(x), 5, 80);
  let r = ctx("route");
  r.clearRect(0, 0, 380, 260);
  r.save();
  r.translate(4, 9);
  r.scale(0.105, 0.105);
  let p = pathFor(i);
  line(r, p, "#161829", 66);
  line(r, p, "white", 32);
  circle(r, p[0].x, p[0].y, 43, "#ceff43");
  r.restore();
}
