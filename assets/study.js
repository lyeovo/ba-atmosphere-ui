let seed = 399;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const byId = (id) => document.getElementById(id);
function add(id, s) {
  byId(id).insertAdjacentHTML("beforeend", s);
}
for (let i = 0; i < 210; i++) {
  const x = rand() * 1440,
    y = rand() * 470;
  add(
    "stars",
    '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (0.4 + rand() * 1.5) +
      '" fill="white" opacity="' +
      (0.28 + rand() * 0.7) +
      '"/>',
  );
}
for (let i = 0; i < 2; i++)
  for (let x = 0; x < 1440;) {
    let w = 12 + rand() * 43,
      h = (20 + rand() * (i ? 88 : 141)) * (x > 1260 ? 1.45 : 1),
      y = 610 + i * 9 - h;
    add(
      "city",
      `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="var(--${i ? "near" : "far"})"/><rect width="${w * 0.27}" height="${h}" fill="var(--haze)" opacity=".57"/><rect width="${w}" height="${h}" fill="url(#win)"/><path stroke="var(--far)" stroke-width="2" d="M6 0v-${rand() * 25}"/></g>`,
    );
    x += w + rand() * 10;
  }
for (let i = 0; i < 180; i++)
  add(
    "waves",
    `<path d="M${rand() * 1440} ${623 + rand() * 235}h${rand() * 98}" stroke="var(--light)" stroke-width="${rand() * 3}" opacity="${rand() * 0.68}"/>`,
  );
function mark(b, on) {
  b.setAttribute("aria-pressed", String(on));
}
for (let id of ["day", "night"])
  byId(id).onclick = () => {
    document.body.classList.toggle("night", id === "night");
    for (let k of ["day", "night"]) mark(byId(k), k === id);
  };
for (const id of ["solid", "prism"]) {
  const toggle = byId(id);
  toggle.onclick = () => {
    toggle.setAttribute(
      "aria-checked",
      String(document.body.classList.toggle(id)),
    );
  };
}
for (let row of document.querySelectorAll(".row"))
  row.onclick = () => {
    for (let other of document.querySelectorAll(".row")) {
      mark(other, other === row);
      other.lastElementChild.classList.toggle("is-current", other === row);
      other.lastElementChild.textContent = other === row ? "当前项" : "选择";
    }
    byId("note").textContent =
      row.querySelector("b").textContent +
      "　·　" +
      row.querySelector("i").textContent;
  };
