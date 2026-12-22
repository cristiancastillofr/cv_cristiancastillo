const demo = document.querySelector<HTMLElement>(".demo");
if (demo) {
  const result = demo.querySelector<HTMLElement>("#result")!;
  const select = demo.querySelector("select")!;
  const t = (es: string, en: string) =>
    document.documentElement.lang === "en" ? en : es;

  function add(tag: string, text: string) {
    const el = document.createElement(tag);
    el.textContent = text;
    result.append(el);
    return el;
  }

  function action(text: string, callback: () => void) {
    const button = add("button", text);
    button.className = "btn";
    button.onclick = callback;
  }

  function chart(labels: string[], values: number[], unit = "") {
    labels.forEach((label, i) => {
      const row = add("div", label);
      row.className = "metric";
      const value = document.createElement("b");
      value.textContent = values[i] + unit;
      row.append(value);
      const bar = add("div", "");
      bar.className = "meter";
      bar.style.width = (values[i] / values[0]) * 100 + "%";
    });
  }

  function render() {
    result.replaceChildren();
    const index = select.selectedIndex;
    switch (demo?.dataset.case) {
      case "proyecto-reviews-llm": {
        const topic =
          document.querySelector<HTMLSelectElement>("#topic")!.selectedIndex;
        const insights = [
          [
            t(
              "El corte es estrecho en los hombros. Conviene incluir el ancho de la prenda en la guía de tallas.",
              "The shoulders run narrow. Include garment width in the size guide.",
            ),
            t(
              "La tela es suave, aunque varias reseñas mencionan encogimiento tras el lavado.",
              "The fabric is soft, but several reviews mention shrinkage after washing.",
            ),
            t(
              "Los compradores destacan la relación entre precio y calidad en oferta.",
              "Shoppers highlight value for money during sales.",
            ),
          ],
          [
            t(
              "La mayoría compra su talla habitual. Quienes usan plantillas prefieren media talla más.",
              "Most buy their usual size. Customers with insoles prefer half a size up.",
            ),
            t(
              "La amortiguación recibe elogios. El desgaste de la suela concentra las críticas.",
              "Customers praise cushioning. Sole wear is the main complaint.",
            ),
            t(
              "El precio se percibe alto frente a modelos de duración similar.",
              "The price feels high compared with similarly durable models.",
            ),
          ],
        ];
        add(
          "h3",
          index
            ? "4.5 / 5 · 86 " + t("reseñas", "reviews")
            : "4.2 / 5 · 124 " + t("reseñas", "reviews"),
        );
        add("p", insights[index][topic]);
        chart(
          [
            t("Órdenes", "Orders"),
            t("Cancelaciones", "Cancellations"),
            t("Devoluciones", "Returns"),
          ],
          index ? [200, 6, 4] : [200, 11, 10],
        );
        break;
      }
      case "proyecto-sugerencia-tallas": {
        const chest = Number(document.querySelector("input")!.value);
        const width = chest + (index ? 12 : 6);
        const sizes = [88, 94, 100, 106, 112, 118, 124];
        const position = sizes.findIndex((size) => size >= width);
        add(
          "h3",
          chest +
            " cm → " +
            ["XS", "S", "M", "L", "XL", "XXL", "3XL"][position],
        );
        add(
          "p",
          t("Contorno de la prenda", "Garment circumference") +
            " · " +
            sizes[position] +
            " cm",
        );
        add(
          "p",
          t("Holgura disponible", "Available ease") +
            " · " +
            (sizes[position] - chest) +
            " cm",
        );
        break;
      }
      case "proyecto-cx-postventa": {
        add("h3", t("Polera azul · Talla M", "Blue T-shirt · Size M"));
        function complete(message: string) {
          result.replaceChildren();
          add("h3", message);
          action(t("Reiniciar", "Start again"), render);
        }
        if (index === 0) {
          add(
            "p",
            t(
              "Elige otra talla para cambiar la polera.",
              "Choose a different size for your exchange.",
            ),
          );
          for (const size of ["S", "L", "XL"]) {
            action(size, () =>
              complete(
                t("Cambio solicitado · Talla ", "Exchange requested · Size ") +
                  size,
              ),
            );
          }
        } else if (index === 1) {
          add(
            "p",
            t(
              "Puedes recibir otra unidad sin costo.",
              "You can receive a free replacement.",
            ),
          );
          action(t("Reponer", "Replace"), () =>
            complete(t("Reposición solicitada", "Replacement requested")),
          );
        } else
          add(
            "p",
            t(
              "Puedes conservar tu compra o pedir un reembolso.",
              "Keep your order or request a refund.",
            ),
          );
        action(t("Solicitar devolución", "Request return"), () =>
          complete(t("Devolución solicitada", "Return requested")),
        );
        break;
      }
      case "proyecto-webapp-datos": {
        const rows = index ? [2, 3, 1] : [2, 0, 1];
        add("h3", t("Validación de cantidades", "Quantity validation"));
        rows.forEach((qty, i) =>
          add(
            "p",
            "#104" +
              i +
              " · " +
              qty +
              " " +
              t("unid.", qty === 1 ? "unit" : "units") +
              " · " +
              (qty > 0
                ? "✓ OK"
                : t(
                    "La cantidad debe ser positiva",
                    "Quantity must be positive",
                  )),
          ),
        );
        if (rows.includes(0)) {
          action(t("Corregir cantidad a 3", "Correct quantity to 3"), () => {
            select.selectedIndex = 1;
            render();
          });
        } else
          action(t("Procesar órdenes", "Process orders"), () => {
            result.replaceChildren();
            add(
              "h3",
              t(
                "3 órdenes procesadas · 6 unidades",
                "3 orders processed · 6 units",
              ),
            );
            add("pre", "POST /orders → 201 Created");
            action(t("Reiniciar", "Reset"), () => {
              select.selectedIndex = 0;
              render();
            });
          });
        break;
      }
      case "operaciones": {
        const counts = index ? [960, 940, 920, 890] : [1200, 1140, 1100, 1020];
        add(
          "h3",
          t("Entregadas", "Delivered") +
            " · " +
            ((100 * counts[3]) / counts[0]).toFixed(1) +
            "%",
        );
        chart(
          t(
            "Ingresadas,Facturadas,Despachadas,Entregadas",
            "Placed,Invoiced,Shipped,Delivered",
          ).split(","),
          counts,
        );
        break;
      }
      case "postventa": {
        const [gross, cancel, returns] = index ? [80, 5, 2] : [120, 6, 12];
        add(
          "h3",
          t("Venta neta", "Net sales") +
            " · CLP " +
            (gross - cancel - returns) +
            " M",
        );
        chart(
          t(
            "Venta bruta,Cancelaciones,Devoluciones",
            "Gross sales,Cancellations,Returns",
          ).split(","),
          [gross, cancel, returns],
          " M",
        );
      }
    }
  }
  demo.addEventListener("input", render);
  render();
}
