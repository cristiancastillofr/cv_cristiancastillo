export default function init() {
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
      category: t("Muebles", "Furniture"),
      subcategory: t("Tapicería", "Upholstery"),
      monthly: [16, 18, 21, 17, 24, 27, 19, 23, 26, 22, 29, 32],
      scoreBiasByTopic: [1, -1, 0],
      comments: [
        [
          t("El ancho queda perfecto en mi living.", "The width is perfect for my living room."),
          t("El asiento es muy profundo para apoyar bien los pies.", "The seat is too deep for me to rest my feet comfortably on the floor."),
        ],
        [
          t(
            "El asiento es firme y cómodo.",
            "The seat is firm and comfortable.",
          ),
          t(
            "El tapizado se desgastó muy rápido.",
            "The upholstery wore out too quickly.",
          ),
        ],
        [
          t("El descuento de la oferta se aplicó tal como aparecía en la ficha.", "The sale discount matched what was shown on the product page."),
          t(
            "El costo del despacho apareció recién al pagar y encareció la compra.",
            "The delivery fee only appeared at checkout and made the purchase more expensive.",
          ),
        ],
      ],
    },
    {
      sku: "882740512",
      title: t("Zapato urbano Adolfo", "Adolfo urban shoes"),
      brand: "La Martina",
      category: t("Calzado", "Footwear"),
      subcategory: t("Hombre", "Men"),
      monthly: [22, 24, 19, 27, 25, 31, 34, 26, 29, 33, 38, 42],
      scoreBiasByTopic: [0, 2, 2],
      comments: [
        [
          t("Los centímetros de la guía coinciden con el largo de la plantilla.", "The size guide matches the actual insole length."),
          t("La punta es estrecha y me aprieta los dedos.", "The toe box is narrow and squeezes my toes."),
        ],
        [
          t("La suela amortigua muy bien.", "The sole has great cushioning."),
          t("La costura se soltó pronto.", "The stitching came loose quickly."),
        ],
        [
          t("Pude pagar en cuotas sin interés y el total quedó claro.", "I could pay in interest-free installments and the total was clear."),
          t(
            "El mismo modelo en otro color costaba más y la ficha no explicaba la diferencia.",
            "The same model in another color cost more, and the listing did not explain the difference.",
          ),
        ],
      ],
    },
  ];
  type Review = { date: string; score: number; topic: number; text: string };
  let rows: Review[] = [];
  let visible: Review[] = [];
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
  const actions = [
    t("Revisa las medidas y la guía de tallas en la ficha.", "Check the measurements and size guidance on the product page."),
    t("Contrasta los problemas mencionados con el equipo de calidad.", "Check the reported issues with the quality team."),
    t("Revisa cómo se muestran los precios por variante y los costos adicionales antes del pago.", "Check how variant prices and additional costs are shown before checkout."),
  ];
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
  const reasonLabels = [
    t("Talla o medidas", "Size or measurements"),
    t("Defecto de fabricación", "Manufacturing defect"),
    t("Producto distinto al solicitado", "Wrong item received"),
    t("Daño durante la entrega", "Damage in transit"),
    t("Diferencia con la publicación", "Listing discrepancy"),
    t("Cambio de opinión", "Change of mind"),
  ];

  function renderRates(orders: number, cancelled: number, returned: number) {
    // Round each displayed component once, then sum the displayed values.
    const cancelPoints = Math.round((10_000 * cancelled) / orders);
    const returnPoints = Math.round((10_000 * returned) / orders);
    const totalPoints = cancelPoints + returnPoints;
    const percent = new Intl.NumberFormat(document.documentElement.lang, {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const format = (points: number) => percent.format(points / 10_000);
    const equation = el("div", "");
    equation.className = "rate-equation";
    const components = [
      stat(t("Tasa NC", "Credit note rate"), format(totalPoints)),
      stat(t("Cancelaciones", "Cancellations"), format(cancelPoints)),
      stat(t("Devoluciones", "Returns"), format(returnPoints)),
    ];
    equation.append(components[0], el("span", "="), components[1], el("span", "+"), components[2]);
    const track = el("div", "");
    track.className = "rate-track";
    track.setAttribute("aria-hidden", "true");
    [cancelPoints, returnPoints].forEach((value) => {
      const segment = el("i", "");
      segment.style.flexGrow = String(value);
      track.append(segment);
    });
    track.hidden = totalPoints === 0;
    get("rates").replaceChildren(
      equation,
      track,
      el("small", t(
        `${orders} órdenes simuladas · ${cancelled} canceladas · ${returned} devueltas`,
        `${orders} simulated orders · ${cancelled} cancelled · ${returned} returned`,
      )),
    );
  }

  function exchange(question: string, paragraphs: string[]) {
    const turn = el("div", "");
    turn.className = "review-chat-turn";
    const prompt = el("p", "");
    prompt.className = "review-chat-question";
    prompt.append(el("b", t("Equipo comercial", "Sales team")), document.createTextNode(question));
    const answer = el("div", "");
    answer.className = "review-chat-answer";
    answer.append(el("b", t("Asistente", "Assistant")), ...paragraphs.map((text) => el("p", text)));
    turn.append(prompt, answer);
    return turn;
  }
  function plot(id: string, title: string, labels: string[], values: number[]) {
    const container = get(id);
    container.replaceChildren(el("b", title));
    const bars = el("div", "");
    bars.className = "bars";
    values.forEach((value, i) => {
      const bar = el("div", String(value));
      const fill = el("i", "");
      fill.style.height = (80 * value) / Math.max(1, ...values) + "px";
      bar.append(fill, el("small", labels[i]));
      bars.append(bar);
    });
    container.append(bars);
  }
  function distribution(id: string, title: string, labels: string[], values: number[]) {
    const list = el("ul", "");
    list.className = "chart-rows";
    const maximum = Math.max(1, ...values);
    values.forEach((value, i) => {
      const item = el("li", "");
      const track = el("span", "");
      track.className = "chart-track";
      const fill = el("i", "");
      fill.style.width = (100 * value) / maximum + "%";
      track.append(fill);
      item.append(el("span", labels[i]), track, el("strong", String(value)));
      list.append(item);
    });
    get(id).replaceChildren(el("h4", title), list);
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
    const inRange = (date: string) => (!from || date >= from) && (!to || date <= to);
    const sofa = product === products[0];
    rows = product.monthly.flatMap((count, month) => {
      const days = new Date(Date.UTC(2025, month + 1, 0)).getUTCDate();
      return Array.from({ length: count }, (_, i): Review => {
        const date = new Date(Date.UTC(2025, month, 1 + Math.floor(i * days / count)))
          .toISOString().slice(0, 10);
        const topic = (i + month) % names.length;
        const variation = (i * 13 + month * 7 + Math.floor(i / 4)) % 11;
        const baseScore = 1 + Math.floor(variation / 2.3);
        const score = Math.min(5, Math.max(1, baseScore + product.scoreBiasByTopic[topic]));
        return { date, topic, score, text: product.comments[topic][score >= 4 ? 0 : 1] };
      });
    }).filter((row) => inRange(row.date));
    if (!rows.length) {
      warning.textContent = t(
        "Sin reseñas en ese período. Prueba con 2025.",
        "No reviews in this period. Try 2025.",
      );
      return;
    }
    get("report").hidden = false;
    const mean = rows.reduce((sum, row) => sum + row.score, 0) / rows.length;
    get("rating").replaceChildren(
      el("strong", mean.toFixed(1) + "/5"),
      el("small", rows.length + t(" reseñas", " reviews")),
    );
    get("info").replaceChildren(
      stat(t("Producto", "Product"), product.title),
      stat(t("Categoría", "Category"), product.category),
      stat(t("Subcategoría", "Subcategory"), product.subcategory),
      stat(t("Marca", "Brand"), product.brand),
    );
    const themes = names.map((name, index) => {
      const matches = rows.filter((row) => row.topic === index);
      return {
        name,
        action: actions[index],
        strengths: matches.filter((row) => row.score >= 4),
        concerns: matches.filter((row) => row.score <= 3),
      };
    });
    const positive = themes.reduce((sum, theme) => sum + theme.strengths.length, 0);
    const ranked = (key: "strengths" | "concerns") =>
      themes.filter((theme) => theme[key].length).sort((a, b) => b[key].length - a[key].length);
    const priorities = ranked("concerns");
    const priority = priorities[0];
    const breakdown = el("div", "");
    breakdown.className = "review-findings";
    for (const [key, heading] of [
      ["strengths", t("Lo que valoran los clientes", "What customers value")],
      ["concerns", t("Qué conviene revisar", "What to investigate")],
    ] as const) {
      const panel = el("div", "");
      panel.className = "review-finding";
      panel.append(el("h4", heading));
      const list = el("ol", "");
      for (const theme of ranked(key)) {
        const entries = theme[key];
        const item = el("li", "");
        item.append(
          el("strong", theme.name + " · " + entries.length),
          el("span", t(`«${entries[0].text}»`, `“${entries[0].text}”`)),
        );
        list.append(item);
      }
      panel.append(list.children.length
        ? list
        : el("p", t("Sin comentarios de este tipo en el período.", "No feedback of this type in this period.")));
      breakdown.append(panel);
    }
    const topics = get("topics");
    topics.replaceChildren(
      el("h4", t("Hallazgos del período", "Findings for this period")),
      el("p", t(
        `${positive} de ${rows.length} reseñas tienen 4 o 5 estrellas. Cada reseña se asigna a un tema principal.`,
        `${positive} of ${rows.length} reviews have 4 or 5 stars. Each review is assigned to one main topic.`,
      )),
      breakdown,
    );
    if (priority) {
      const nextAction = el("p", t(
        `Primera acción sugerida · ${priority.name} reúne ${priority.concerns.length} reseñas de 1 a 3 estrellas. ${priority.action}`,
        `Suggested first action · ${priority.name} has ${priority.concerns.length} reviews rated 1 to 3 stars. ${priority.action}`,
      ));
      nextAction.className = "review-priority";
      topics.append(nextAction);
    }
    for (const theme of themes) {
      const detail = el("details", "");
      detail.append(el("summary", theme.name), el("p", t(
        `${theme.strengths.length} reseñas de 4 o 5 estrellas y ${theme.concerns.length} de 1 a 3 estrellas.`,
        `${theme.strengths.length} reviews rated 4 or 5 stars and ${theme.concerns.length} rated 1 to 3 stars.`,
      )));
      if (theme.concerns.length) detail.append(el("p", theme.action));
      topics.append(detail);
    }

    // Generate a separate set of orders. Each returned order has exactly one reason.
    const reasons = reasonLabels.map(() => 0);
    const reasonMix = sofa ? [0, 1, 1, 2, 3, 3, 4, 5, 4, 0] : [0, 0, 0, 1, 2, 3, 4, 5, 1, 4];
    let orderSerial = 0;
    let orders = 0;
    let cancelled = 0;
    for (let day = 0; day < 365; day++) {
      const date = new Date(Date.UTC(2025, 0, day + 1)).toISOString().slice(0, 10);
      const orderCount = (sofa ? 4 : 6) + ((day * 13 + Math.floor(day / 18)) % 5);
      for (let i = 0; i < orderCount; i++) {
        const serial = orderSerial++;
        if (!inRange(date)) continue;
        orders++;
        const outcome = (serial * 37 + Math.floor(serial / 101)) % 100;
        if (outcome < 6) cancelled++;
        else if (outcome < (sofa ? 12 : 15)) {
          const reason = reasonMix[(serial + Math.floor(serial / 23)) % reasonMix.length];
          reasons[reason]++;
        }
      }
    }
    const returns = reasons.reduce((sum, count) => sum + count, 0);
    renderRates(orders, cancelled, returns);
    const topReason = reasons.indexOf(Math.max(...reasons));
    const conversation = get("answers");
    conversation.replaceChildren();
    if (priority) conversation.append(exchange(
      t("¿Qué debería revisar primero el equipo comercial?", "What should the sales team investigate first?"),
      [
        t(
          `Empezaría por ${priority.name.toLowerCase()}. Aparece en ${priority.concerns.length} reseñas de 1 a 3 estrellas del período. Por ejemplo, «${priority.concerns[0].text}».`,
          `I would start with ${priority.name.toLowerCase()}. It appears in ${priority.concerns.length} reviews rated 1 to 3 stars in this period. For example, “${priority.concerns[0].text}”`,
        ),
        priority.action,
      ],
    ));
    conversation.append(
      exchange(
        t("¿Cuál fue el motivo de devolución más frecuente?", "What was the most common return reason?"),
        [returns ? t(
          `En las ${orders} órdenes simuladas hubo ${returns} devoluciones y ${cancelled} cancelaciones. Entre las devoluciones, «${reasonLabels[topReason]}» registró ${reasons[topReason]} casos, el mayor recuento del período.`,
          `The ${orders} simulated orders include ${returns} returns and ${cancelled} cancellations. Among the returns, “${reasonLabels[topReason]}” had ${reasons[topReason]} cases, the highest count in this period.`,
        ) : t("No se registraron devoluciones simuladas en este período.", "There were no simulated returns in this period.")],
      ),
      exchange(
        t("¿Sabemos si las quejas en reseñas provocaron las devoluciones?", "Do we know if complaints in reviews led to returns?"),
        [t(
          "El análisis muestra los temas de las reseñas y los motivos registrados en las órdenes. Para evaluar esa relación habría que vincular cada reseña con la orden correspondiente y verificar el motivo de devolución.",
          "The analysis shows review themes and reasons recorded on orders. To assess that relationship, link each review to its order and verify the recorded return reason.",
        )],
      ),
    );
    switchTab(false);
    distribution(
      "scores",
      t("Calificaciones", "Ratings"),
      ["5 ★", "4 ★", "3 ★", "2 ★", "1 ★"],
      [5, 4, 3, 2, 1].map((n) => rows.filter((row) => row.score === n).length),
    );
    distribution(
      "reasons",
      t("Motivos de devolución simulados", "Simulated return reasons"),
      reasonLabels,
      reasons,
    );
    const firstMonth = Number((from || "2025-01-01").slice(5, 7));
    const lastMonth = Number((to || "2025-12-31").slice(5, 7));
    const months = Array.from({length: lastMonth - firstMonth + 1}, (_, i) => firstMonth + i);
    const monthFormat = new Intl.DateTimeFormat(document.documentElement.lang, { month: "short", timeZone: "UTC" });
    plot(
      "months",
      t("Reseñas por mes", "Reviews by month"),
      months.map(month => monthFormat.format(new Date(Date.UTC(2025, month - 1, 1)))),
      months.map(month => rows.filter((row) => Number(row.date.slice(5, 7)) === month).length),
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
}
