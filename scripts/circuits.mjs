import { writeFile } from "node:fs/promises";

const color = "#24384e";
const wire = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
const label = (x, y, value, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}">${value}</text>`;
const node = (x, y, name, open = false) =>
  `<circle cx="${x}" cy="${y}" r="${open ? 5 : 3}" fill="${open ? "white" : color}"/>` +
  (name ? label(x, y - 13, name) : "");
const resistor = (x, y, name, vertical = false) =>
  `<g transform="translate(${x} ${y})${vertical ? " rotate(90)" : ""}"><path d="M-32 0H-20M20 0H32"/><rect x="-20" y="-7" width="40" height="14" fill="white"/></g>` +
  label(
    x + (vertical ? 17 : 0),
    y + (vertical ? 5 : -15),
    name,
    vertical ? "start" : "middle",
  );
// A battery's longer plate marks its positive terminal. Internal resistance,
// when specified in the label, belongs to the same source element.
const battery = (x, y, name, positive = "left") => {
  const vertical = positive === "up" || positive === "down";
  const left = positive === "left" || positive === "up";
  return (
    `<g transform="translate(${x} ${y})${vertical ? " rotate(90)" : ""}"><path d="M-22 0H-5M5 0H22M-5 ${left ? -17 : -8}V${left ? 17 : 8}M5 ${left ? -8 : -17}V${left ? 8 : 17}"/></g>` +
    label(
      x + (vertical ? 25 : 0),
      y + (vertical ? 5 : -25),
      name,
      vertical ? "start" : "middle",
    ) +
    label(
      x + (vertical ? -18 : left ? -15 : 15),
      y + (vertical ? (left ? -8 : 19) : 28),
      "+",
    )
  );
};
const ground = (x, y) =>
  wire(x, y, x, y + 15) +
  wire(x - 15, y + 15, x + 15, y + 15) +
  wire(x - 10, y + 21, x + 10, y + 21) +
  wire(x - 5, y + 27, x + 5, y + 27);
const hRes = (a, b, y, name) => {
  const mid = (a + b) / 2;
  return (
    wire(a, y, mid - 32, y) + resistor(mid, y, name) + wire(mid + 32, y, b, y)
  );
};
const vRes = (x, a, b, name) => {
  const mid = (a + b) / 2;
  return (
    wire(x, a, x, mid - 32) +
    resistor(x, mid, name, true) +
    wire(x, mid + 32, x, b)
  );
};
const hBat = (a, b, y, name, positive = "left") => {
  const mid = (a + b) / 2;
  return (
    wire(a, y, mid - 22, y) +
    battery(mid, y, name, positive) +
    wire(mid + 22, y, b, y)
  );
};
const vBat = (x, a, b, name, positive) => {
  const mid = (a + b) / 2;
  return (
    wire(x, a, x, mid - 22) +
    battery(x, mid, name, positive) +
    wire(x, mid + 22, x, b)
  );
};
const save = (id, title, body) =>
  writeFile(
    new URL(`../public/figures/circuit-${id}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" role="img" aria-labelledby="title"><title id="title">${title}</title><rect width="640" height="340" rx="8" fill="#fbfdff"/><g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g><style>text{font:17px system-ui,sans-serif;fill:${color};stroke:none}</style></svg>\n`,
  );

await save(
  "3.2-2",
  "电池、内阻与可替换负载电阻",
  wire(160, 75, 470, 75) +
    wire(160, 75, 160, 120) +
    vBat(160, 120, 240, "ℰ, r", "up") +
    wire(160, 240, 160, 275) +
    wire(160, 275, 470, 275) +
    vRes(470, 75, 275, "R") +
    label(320, 320, "R = R₁ 或 R₂"),
);

await save(
  "3.3-21",
  "两电池单回路与接地参考点，原接法",
  hBat(90, 250, 95, "ℰ₁, r₁") +
    hRes(250, 385, 95, "R₃") +
    hBat(385, 550, 95, "ℰ₂, r₂", "right") +
    wire(90, 95, 90, 260) +
    wire(550, 95, 550, 260) +
    hRes(90, 320, 260, "R₁") +
    hRes(320, 550, 260, "R₂") +
    ground(320, 260) +
    node(90, 95, "a") +
    node(250, 95, "b") +
    node(385, 95, "c") +
    node(550, 95, "d"),
);

await save(
  "3.3-22",
  "开路端点 a 与三个理想电源",
  vRes(95, 75, 180, "R₃") +
    hBat(95, 390, 75, "ℰ₃") +
    wire(390, 75, 390, 110) +
    node(390, 110, "a", true) +
    hRes(95, 300, 180, "R₂") +
    node(300, 180, "b") +
    wire(300, 180, 300, 155) +
    node(300, 155, "", true) +
    hBat(300, 540, 180, "ℰ₁", "right") +
    vRes(540, 180, 290, "R₁") +
    wire(95, 180, 95, 290) +
    hBat(95, 540, 290, "ℰ₂", "right") +
    node(540, 290, "c") +
    node(95, 180, "L"),
);

await save(
  "3.4-1",
  "节点电势法，两电源的正极均在上方",
  hRes(95, 320, 80, "R₁") +
    hRes(320, 535, 80, "R₂") +
    vRes(320, 80, 275, "R") +
    vBat(95, 80, 275, "ℰ₁", "up") +
    vBat(535, 80, 275, "ℰ₂", "up") +
    wire(95, 275, 535, 275) +
    node(320, 80, "V") +
    label(320, 320, "公共节点：φ = 0"),
);

await save(
  "3.4-2",
  "三并联支路，电源一二正极向下，电源三正极向上",
  wire(115, 60, 465, 60) +
    wire(115, 290, 465, 290) +
    vBat(115, 60, 160, "ℰ₁", "down") +
    vRes(115, 160, 290, "R₁") +
    vBat(290, 60, 160, "ℰ₂", "down") +
    vRes(290, 160, 290, "R₂") +
    vRes(465, 60, 175, "R₃") +
    vBat(465, 175, 290, "ℰ₃", "up") +
    node(290, 60, "a") +
    node(290, 290, "b"),
);

await save(
  "3.4-3",
  "中支路开路或短路的三电源网络",
  hBat(95, 530, 60, "ℰ₁, r₁") +
    hBat(95, 530, 290, "ℰ₃, r₃") +
    vRes(95, 60, 175, "R₁") +
    vRes(95, 175, 290, "R₃") +
    vRes(530, 60, 175, "R₅") +
    vRes(530, 175, 290, "R₄") +
    wire(95, 175, 135, 175) +
    node(135, 175, "a", true) +
    node(200, 175, "b", true) +
    hBat(200, 350, 175, "ℰ₂, r₂") +
    hRes(350, 530, 175, "R₂") +
    node(530, 175, "x"),
);

await save(
  "3.4-4",
  "两个并联电源与第三电源及负载",
  hBat(125, 290, 85, "ℰ₁, r₁") +
    hRes(290, 430, 85, "R₁") +
    hBat(125, 430, 185, "ℰ₂, r₂") +
    wire(125, 85, 125, 185) +
    wire(430, 85, 430, 185) +
    wire(75, 135, 125, 135) +
    wire(430, 135, 450, 135) +
    hBat(450, 575, 135, "ℰ₃, r₃", "right") +
    wire(75, 135, 75, 290) +
    wire(575, 135, 575, 290) +
    hRes(75, 575, 290, "R₂"),
);
