export default function init() {
  const t = (es: string, en: string) =>
    document.documentElement.lang === "en" ? en : es;
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const products = [
    {
      sku: "10297526",
      title: "Sofá Mira 3C PU Bitono",
      brand: "Rosen",
      category: t("Muebles", "Furniture"),
      subcategory: t("Tapicería", "Upholstery"),
      monthly: [16, 18, 21, 17, 24, 27, 19, 23, 26, 22, 29, 32],
      scoreBiasByTopic: [1, -1, 0],
      themes: [
        {
          positive: {
            label: t("Precio", "Price"),
            quote: t("Por el precio, me pareció una buena compra para un sofá de tres cuerpos.", "For the price, it was a good buy for a three-seater sofa."),
          },
          negative: {
            label: t("Instructivo en otro idioma", "Instructions in another language"),
            quote: t("El instructivo venía solo en portugués y me costó entender cómo se fijaban las patas.", "The instructions were only in Portuguese, and I had trouble figuring out how to attach the legs."),
            action: t("Pide al proveedor un instructivo en español y súbelo a la ficha del producto.", "Ask the supplier for Spanish instructions and add them to the product listing."),
          },
        },
        {
          positive: {
            label: t("Calidad del tapizado", "Upholstery quality"),
            quote: t("La tela se siente gruesa y las costuras del tapizado están bien rematadas.", "The fabric feels thick and the upholstery seams are neatly finished."),
          },
          negative: {
            label: t("Medidas que no coinciden", "Measurements do not match"),
            quote: t("Medí el sofá de brazo a brazo y era más ancho de lo que indicaba la ficha.", "I measured it from arm to arm and it was wider than the listing said."),
            action: t("Solicita al proveedor que mida una unidad armada de brazo a brazo y corrige las dimensiones publicadas si hay diferencias.", "Ask the supplier to measure an assembled unit from arm to arm and correct the listed dimensions if they differ."),
          },
        },
        {
          positive: {
            label: t("Color fiel a las fotos", "Color matches the photos"),
            quote: t("El tono del tapizado es tal como se veía en las fotos de la ficha.", "The upholstery shade matches the listing photos."),
          },
          negative: {
            label: t("Incomodidad al sentarse", "Uncomfortable seating"),
            quote: t("Al sentarme en el centro se siente una viga debajo del cojín.", "When I sit in the middle, I can feel a support beam beneath the cushion."),
            action: t("Pide a calidad que revise el travesaño central y el acolchado del asiento con el proveedor.", "Ask the quality team to inspect the center support beam and seat padding with the supplier."),
          },
        },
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
      themes: [
        {
          positive: {
            label: t("Precio", "Price"),
            quote: t("Me pareció un buen precio para un zapato urbano de uso diario.", "It felt like a fair price for an everyday shoe."),
          },
          negative: {
            label: t("Talla pequeña", "Runs small"),
            quote: t("Pedí mi 42 habitual y el zapato me quedó corto de largo.", "I ordered my usual size 42, but the shoe was too short."),
            action: t("Solicita al proveedor que contraste el largo de la plantilla con la guía por talla y corrige la ficha si las medidas no coinciden.", "Ask the supplier to compare the insole length against the size chart and correct the listing if the measurements differ."),
          },
        },
        {
          positive: {
            label: t("Agarre de la suela", "Outsole grip"),
            quote: t("La suela tiene buen agarre en baldosas lisas.", "The outsole grips well on smooth tile."),
          },
          negative: {
            label: t("Horma estrecha", "Narrow toe box"),
            quote: t("De largo me queda bien, pero la punta me aprieta los dedos.", "The length is right, but the toe box squeezes my toes."),
            action: t("Valida el ancho de la puntera y señala en la ficha si la horma es angosta.", "Check the toe box width and note in the listing if the shoe has a narrow fit."),
          },
        },
        {
          positive: {
            label: t("Diseño y acabado", "Design and finish"),
            quote: t("El acabado negro mate combina bien con jeans y pantalones de vestir.", "The matte black finish goes well with jeans and dress pants."),
          },
          negative: {
            label: t("Costura del empeine", "Vamp seam"),
            quote: t("Se abrió la costura que une el empeine con el lateral, cerca de los cordones.", "The seam where the vamp meets the side panel opened near the laces."),
            action: t("Envía al proveedor fotos y números de lote para que revise esa unión.", "Send the supplier photos and batch numbers so they can inspect that seam."),
          },
        },
      ],
    },
  ];
  type Review = { date: string; score: number; topic: number; label: string; text: string };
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
        [r.date, r.score, r.label, '"' + r.text + '"'].join(","),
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
  const otherReasons = [
    t("Producto distinto al solicitado", "Wrong item received"),
    t("Daño durante la entrega", "Damage in transit"),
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
    prompt.append(el("b", t("Usuario", "User")), document.createTextNode(question));
    const answer = el("div", "");
    answer.className = "review-chat-answer";
    const assistant = el("b", t("Asistente", "Assistant"));
    assistant.className = "review-assistant-name";
    assistant.prepend(get<HTMLTemplateElement>("review-sparkles").content.cloneNode(true));
    answer.append(assistant, ...paragraphs.map((text) => el("p", text)));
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
        const topic = (i + month) % product.themes.length;
        const variation = (i * 13 + month * 7 + Math.floor(i / 4)) % 11;
        const baseScore = 1 + Math.floor(variation / 2.3);
        const score = Math.min(5, Math.max(1, baseScore + product.scoreBiasByTopic[topic]));
        const feedback = score >= 4 ? product.themes[topic].positive : product.themes[topic].negative;
        return { date, topic, score, label: feedback.label, text: feedback.quote };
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
    const themes = product.themes.map((theme, index) => {
      const matches = rows.filter((row) => row.topic === index);
      return {
        ...theme,
        strengths: matches.filter((row) => row.score >= 4),
        concerns: matches.filter((row) => row.score <= 3),
      };
    });
    const ranked = (key: "strengths" | "concerns") =>
      themes.filter((theme) => theme[key].length).sort((a, b) => b[key].length - a[key].length);
    const priorities = ranked("concerns");
    const priority = priorities[0];
    const breakdown = el("div", "");
    breakdown.className = "review-findings";
    for (const [key, sentiment, heading] of [
      ["concerns", "negative", t("Qué conviene revisar", "What to investigate")],
      ["strengths", "positive", t("Lo que valoran los clientes", "What customers value")],
    ] as const) {
      const panel = el("div", "");
      panel.className = "review-finding";
      if (sentiment === "negative") panel.classList.add("review-finding-concerns");
      panel.append(el("h4", heading));
      const list = el("ol", "");
      for (const theme of ranked(key)) {
        const entries = theme[key];
        const item = el("li", "");
        item.append(
          el("strong", theme[sentiment].label + " · " + entries.length),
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
      breakdown,
    );
    if (priority) {
      const nextAction = el("p", t(
        `Primera acción sugerida · ${priority.negative.label} reúne ${priority.concerns.length} reseñas de 1 a 3 estrellas. ${priority.negative.action}`,
        `Suggested first action · ${priority.negative.label} has ${priority.concerns.length} reviews rated 1 to 3 stars. ${priority.negative.action}`,
      ));
      nextAction.className = "review-priority";
      topics.append(nextAction);
    }
    // Generate a separate set of orders. Each returned order has exactly one reason.
    const reasonLabels = [...product.themes.map((theme) => theme.negative.label), ...otherReasons];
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
      t("¿Qué debería revisar primero?", "What should I check first?"),
      [
        t(
          `Empezaría por este hallazgo: ${priority.negative.label}. Aparece en ${priority.concerns.length} reseñas de 1 a 3 estrellas del período. Una de ellas dice: «${priority.concerns[0].text}»`,
          `I would start with this finding: ${priority.negative.label}. It appears in ${priority.concerns.length} reviews rated 1 to 3 stars this period. One customer wrote: “${priority.concerns[0].text}”`,
        ),
        priority.negative.action,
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
    );
    const followUp = priorities.slice(1);
    if (followUp.length) conversation.append(exchange(
      t("¿Qué otras mejoras podemos gestionar?", "What other improvements can we make?"),
      followUp.map(({ negative }) => negative.label + " · " + negative.action),
    ));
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
  const search = get<HTMLFormElement>("search");
  search.onsubmit = (e) => {
    e.preventDefault();
    delete search.dataset.reviewCue;
    analyze();
  };
  document.querySelectorAll<HTMLButtonElement>(".examples button").forEach(
    (button) =>
      (button.onclick = () => {
        get<HTMLInputElement>("sku").value = button.textContent!;
        if (button.hasAttribute("data-review-example")) {
          search.dataset.reviewCue = "analyze";
          return;
        }
        delete search.dataset.reviewCue;
        analyze();
      }),
  );
  analyze();
}
