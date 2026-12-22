const t = (es: string, en: string) =>
  document.documentElement.lang === "en" ? en : es;
const get = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const names = [
  t("Tamaño / Talla", "Size"),
  t("Calidad", "Quality"),
  t("Precio", "Price"),
];
const products = [
  {
    sku: "10297526",
    title: "Sofá Mira 3C PU Bitono",
    brand: "Rosen",
    type: t("Muebles · Tapicería", "Furniture · Upholstery"),
    count: 94,
    comments: [
      [
        t("Cabe bien en mi living.", "It fits my living room well."),
        t("Tres personas quedan apretadas.", "Three people feel cramped."),
      ],
      [
        t("El asiento es firme y cómodo.", "The seat is firm and comfortable."),
        t(
          "El tapizado se desgastó muy rápido.",
          "The upholstery wore out too quickly.",
        ),
      ],
      [
        t("Buen precio en oferta.", "Good price on sale."),
        t(
          "Por este precio esperaba mejores terminaciones.",
          "I expected better finishes at this price.",
        ),
      ],
    ],
  },
  {
    sku: "882740512",
    title: t("Zapato urbano Adolfo", "Adolfo urban shoes"),
    brand: "La Martina",
    type: t("Calzado · Hombre", "Footwear · Men"),
    count: 175,
    comments: [
      [
        t("Mi talla habitual me queda bien.", "My usual size fits."),
        t("La horma es demasiado estrecha.", "The fit is too narrow."),
      ],
      [
        t("La suela amortigua muy bien.", "The sole has great cushioning."),
        t("La costura se soltó pronto.", "The stitching came loose quickly."),
      ],
      [
        t("Vale lo que cuesta.", "Worth the price."),
        t(
          "Hay alternativas más económicas.",
          "There are cheaper alternatives.",
        ),
      ],
    ],
  },
];
type Review = { date: string; score: number; topic: number; text: string };
let rows: Review[] = [];
let visible: Review[] = [];
let insights: string[] = [];
function el(tag: string, text: string) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
function stat(label: string, value: string) {
  const box = el("div", label);
  box.append(el("strong", value));
  return box;
}
function table() {
  const filter = get<HTMLInputElement>("filter").value.toLowerCase();
  visible = rows.filter((row) => row.text.toLowerCase().includes(filter));
  document.querySelector(".reviews tbody")!.replaceChildren(
    ...visible.map((row) => {
      const tr = el("tr", "");
      tr.append(
        el("td", row.date),
        el("td", row.score + " ★"),
        el("td", row.text),
      );
      return tr;
    }),
  );
}
get("filter").oninput = table;
get("csv").onclick = () => {
  const content = [
    t("Fecha,Estrellas,Tema,Reseña", "Date,Stars,Topic,Review"),
    ...visible.map((r) =>
      [r.date, r.score, names[r.topic], '"' + r.text + '"'].join(","),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "reviews.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
function switchTab(chat: boolean) {
  get("ask").hidden = !chat;
  get("topics").hidden = chat;
  get("chat").setAttribute("aria-pressed", String(chat));
  get("insights").setAttribute("aria-pressed", String(!chat));
}
get("chat").onclick = () => switchTab(true);
get("insights").onclick = () => switchTab(false);
get("ask").onsubmit = (e) => {
  e.preventDefault();
  const field = get("ask").querySelector("input")!;
  const index = [
    /tama|tall|size|fit|medid/,
    /calidad|quality|durab|material/,
    /precio|cost|price|valor/,
    /devol|return|cancel|tasa/,
  ].findIndex((regex) => regex.test(field.value.toLowerCase()));
  get("answers").append(
    el("b", field.value),
    el(
      "p",
      insights[index] ??
        t(
          "Prueba con «¿Qué dicen del precio?» o «¿Cuántas devoluciones hay?».",
          "Try “What do customers say about price?” or “How many returns?”",
        ),
    ),
  );
  field.value = "";
};
function plot(id: string, title: string, labels: string[], values: number[]) {
  const container = get(id);
  container.replaceChildren(el("b", title));
  const bars = el("div", "");
  bars.className = "bars";
  values.forEach((value, i) => {
    const bar = el("div", String(value));
    const fill = el("i", "");
    fill.style.height = (80 * value) / Math.max(...values) + "px";
    bar.append(fill, el("small", labels[i]));
    bars.append(bar);
  });
  container.append(bars);
}
function analyze() {
  const product = products.find(
    (p) => p.sku === get<HTMLInputElement>("sku").value.trim(),
  );
  const from = get<HTMLInputElement>("from").value;
  const to = get<HTMLInputElement>("to").value;
  const warning = get("warning");
  warning.textContent = "";
  get("report").hidden = true;
  if (!product) {
    warning.textContent = t(
      "Selecciona uno de los dos SKU de ejemplo.",
      "Select one of the two sample SKUs.",
    );
    return;
  }
  if (from && to && from > to) {
    warning.textContent = t(
      "Revisa el orden de las fechas.",
      "Check the date order.",
    );
    return;
  }
  rows = Array.from({ length: product.count }, (_, i) => {
    const date = new Date(
      Date.UTC(2025, 0, 1 + Math.floor((i * 365) / product.count)),
    )
      .toISOString()
      .slice(0, 10);
    const topic = i % 3;
    const baseScore = 1 + ((i * 37 + Math.floor(i / 4)) % 5);
    const score =
      i % 4 === 0
        ? Math.min(
            5,
            Math.max(1, baseScore + (product === products[0] ? -1 : 1)),
          )
        : baseScore;
    return {
      date,
      topic,
      score,
      text: product.comments[topic][score >= 4 ? 0 : 1],
    };
  }).filter((row) => (!from || row.date >= from) && (!to || row.date <= to));
  if (!rows.length) {
    warning.textContent = t(
      "Sin reseñas en ese período. Prueba con 2025.",
      "No reviews in this period. Try 2025.",
    );
    return;
  }
  get("report").hidden = false;
  const mean = rows.reduce((sum, row) => sum + row.score, 0) / rows.length;
  get("info").replaceChildren(
    stat(rows.length + t(" reseñas", " reviews"), mean.toFixed(1) + "/5 ★"),
    stat(t("Producto", "Product"), product.title),
    stat(t("Categoría", "Category"), product.type),
    stat(t("Marca", "Brand"), product.brand),
  );
  const positive = rows.filter((row) => row.score >= 4).length;
  const concerns = names
    .map((name, i) => ({
      name,
      count: rows.filter((row) => row.topic === i && row.score <= 3).length,
    }))
    .sort((a, b) => b.count - a.count);
  const main = concerns[0];
  const focus = main.count
    ? t(
        `El tema con más calificaciones de hasta 3 estrellas es ${main.name.toLowerCase()} (${main.count}).`,
        `The topic with the most ratings of 3 stars or below is ${main.name.toLowerCase()} (${main.count}).`,
      )
    : "";
  get("topics").replaceChildren(
    el(
      "p",
      positive +
        t(
          " reseñas con 4 o 5 estrellas de un total de ",
          " reviews with 4 or 5 stars out of ",
        ) +
        rows.length +
        ". " +
        focus,
    ),
  );
  insights = names.map((name, i) => {
    const matches = rows.filter((row) => row.topic === i);
    const high = matches.filter((row) => row.score >= 4).length;
    const detail = el("details", "");
    const text = matches.length
      ? high +
        " / " +
        matches.length +
        t(" con 4 o 5 estrellas. Ejemplo: ", " rated 4 or 5 stars. Example: ") +
        Array.from(new Set(matches.map((row) => row.text))).join(" ")
      : t("Sin comentarios en este período.", "No feedback in this period.");
    detail.append(el("summary", name), el("p", text));
    get("topics").append(detail);
    return text;
  });
  const orders = rows.length * 2 + 12;
  const returns = Math.round(orders * (product === products[0] ? 0.05 : 0.08));
  const cancelled = Math.round(orders * 0.055);
  const pct = (n: number) => ((100 * n) / orders).toFixed(2) + "%";
  get("rates").replaceChildren(
    stat(t("Tasa NC", "Credit note rate"), pct(returns + cancelled)),
    stat(t("Cancelación", "Cancellations"), pct(cancelled)),
    stat(t("Devolución", "Returns"), pct(returns)),
  );
  insights.push(
    returns +
      t(" devoluciones y ", " returns and ") +
      cancelled +
      t(" cancelaciones en ", " cancellations out of ") +
      orders +
      t(" órdenes simuladas.", " simulated orders."),
  );
  get("answers").replaceChildren();
  switchTab(false);
  plot(
    "scores",
    t("Calificaciones", "Ratings"),
    ["1★", "2★", "3★", "4★", "5★"],
    [1, 2, 3, 4, 5].map((n) => rows.filter((row) => row.score === n).length),
  );
  plot(
    "months",
    t("Reseñas por mes", "Reviews by month"),
    Array.from(t("EFMAMJJASOND", "JFMAMJJASOND")),
    Array.from(
      { length: 12 },
      (_, i) =>
        rows.filter((row) => Number(row.date.slice(5, 7)) === i + 1).length,
    ),
  );
  get<HTMLInputElement>("filter").value = "";
  table();
}
get("search").onsubmit = (e) => {
  e.preventDefault();
  analyze();
};
document.querySelectorAll<HTMLButtonElement>(".examples button").forEach(
  (button) =>
    (button.onclick = () => {
      get<HTMLInputElement>("sku").value = button.textContent!;
      analyze();
    }),
);
analyze();
