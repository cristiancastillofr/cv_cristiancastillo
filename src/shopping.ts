export default function init(reset: () => void) {
  const t = (es: string, en: string) =>
    document.documentElement.lang === "en" ? en : es;
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const dialog = document.querySelector<HTMLDialogElement>(".lab dialog");
  get("reset").onclick = reset;
  if (dialog) {
    const sizes = Array.from(
      document.querySelectorAll<HTMLButtonElement>(".size"),
    );
    const colors = Array.from(
      document.querySelectorAll<HTMLButtonElement>(".color"),
    );
    function select(group: HTMLButtonElement[], selected: HTMLButtonElement) {
      group.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === selected)),
      );
    }
    colors.forEach(
      (button, i) =>
        (button.onclick = () => {
          select(colors, button);
          document.querySelector(".gallery")!.classList.toggle("dark", i === 1);
        }),
    );
    sizes.forEach(
      (button) =>
        (button.onclick = () => {
          select(sizes, button);
          get("chosen").textContent =
            t("Talla seleccionada · ", "Selected size · ") + button.textContent;
        }),
    );
    function view(chart: boolean) {
      get("fit").hidden = chart;
      get("measure").hidden = !chart;
      get("history").setAttribute("aria-pressed", String(!chart));
      get("table").setAttribute("aria-pressed", String(chart));
      if (!dialog!.open) dialog!.showModal();
      dialog!.scrollTop = 0;
    }
    get("history").onclick = get("suggest").onclick = () => view(false);
    get("table").onclick = get("guide").onclick = () => view(true);
    const output = get("recommend");
    get("fit").oninput = () => output.replaceChildren();
    get("manual").ontoggle = () => output.replaceChildren();
    get("estimate").onclick = () => {
      const checks = Array.from(
        document.querySelectorAll<HTMLInputElement>(".past input:checked"),
        (input) => Number(input.value),
      );
      let size = 0;
      if (get<HTMLDetailsElement>("manual").open) {
        const [waist, hip] = Array.from(
          document.querySelectorAll<HTMLInputElement>("#manual input"),
          (field) => field.valueAsNumber,
        );
        if (!(waist >= 64 && waist <= 90 && hip >= 94 && hip <= 120)) {
          output.textContent = t(
            "Medidas fuera del rango de la tabla. Revisa ambas medidas.",
            "Outside the size chart. Check both measurements.",
          );
          return;
        }
        size = 36 + Math.max(waist - 65, hip - 95) / 2;
      } else if (checks.length) {
        size = checks.reduce((sum, n) => sum + n, 0) / checks.length;
      } else {
        output.textContent = t(
          "Elige al menos una prenda o ingresa tus medidas.",
          "Choose an item or enter your measurements.",
        );
        return;
      }
      const index = Math.max(
        0,
        Math.min(
          6,
          Math.round(
            (size - 36 + Number(get<HTMLSelectElement>("ease").value)) / 2,
          ),
        ),
      );
      const use = document.createElement("button");
      use.className = "primary";
      use.textContent =
        t("Usar talla sugerida · ", "Use suggested size · ") +
        sizes[index].textContent;
      use.onclick = () => {
        sizes[index].click();
        dialog.close();
      };
      output.replaceChildren(use);
      use.focus();
    };
  } else {
    const reason = get<HTMLSelectElement>("reason");
    const subs = Array.from(document.querySelectorAll<HTMLElement>(".sub"));
    const resolution = get<HTMLSelectElement>("resolution");
    const confirm = get<HTMLButtonElement>("confirm");
    const summary = get("summary");
    const alternatives = [
      t("Solicitar seguimiento", "Request tracking"),
      t("Reprogramar entrega", "Reschedule delivery"),
      t("Cambiar talla o color", "Exchange size or color"),
      t("Corregir dirección", "Correct address"),
      t("Revisar descuento", "Review discount"),
      t("Cambiar medio de pago", "Change payment method"),
      t("Solicitar revisión de precio", "Request price review"),
      t("Conservar la compra", "Keep order"),
    ];
    function update() {
      const exchange = resolution.value === "2";
      get("variants").hidden = !exchange;
      const variant = exchange
        ? " · " +
          Array.from(
            document.querySelectorAll<HTMLSelectElement>("#variants select"),
            (s) => s.value,
          ).join(" / ")
        : "";
      const sub = subs[Number(reason.value)]?.querySelector("select");
      confirm.disabled = !reason.value || !sub?.value;
      summary.textContent = confirm.disabled
        ? t(
            "Completa el motivo y el detalle de tu solicitud.",
            "Choose a reason and specify the issue.",
          )
        : sub!.value + " → " + resolution.selectedOptions[0].text + variant;
    }
    reason.onchange = () => {
      subs.forEach((label, i) => {
        label.hidden = String(i) !== reason.value;
        label.querySelector("select")!.selectedIndex = 0;
      });
      get("offer").hidden = true;
      update();
    };
    subs.forEach((label, i) => {
      const sub = label.querySelector("select")!;
      sub.onchange = () => {
        const choice = i * 2 + sub.selectedIndex - 1;
        get("offer").hidden = !sub.value;
        if (sub.value)
          resolution.replaceChildren(
            new Option(alternatives[choice], String(choice)),
            new Option(
              t(
                "Cancelar y solicitar reembolso",
                "Cancel and request a refund",
              ),
              "cancel",
            ),
          );
        update();
      };
    });
    resolution.onchange = update;
    get("variants").onchange = update;
    confirm.onclick = () => {
      get("done").hidden = false;
      get("done").textContent =
        t("Solicitud simulada · ", "Simulated request · ") +
        summary.textContent;
      document.querySelector<HTMLElement>(".service")!.hidden = true;
      get("reset").focus();
    };
    update();
  }
}
