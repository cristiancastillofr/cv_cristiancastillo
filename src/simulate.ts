export default function init() {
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
          const counts = index
            ? [960, 940, 920, 890]
            : [1200, 1140, 1100, 1020];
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
}
