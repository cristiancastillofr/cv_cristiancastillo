import setupSizeGuide from "./size-guide";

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
    const guide = setupSizeGuide(dialog, (index) => sizes[index].click());
    const suggest = get<HTMLButtonElement>("suggest");
    const callout = suggest.closest<HTMLElement>(".size-cta")!;
    const observer = "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches
      ? new IntersectionObserver(([entry], observer) => {
          if (!suggest.isConnected) {
            observer.disconnect();
            return;
          }
          callout.classList.toggle("size-callout", entry.intersectionRatio >= 0.8);
        }, { threshold: 0.8 })
      : undefined;
    observer?.observe(suggest);
    suggest.onclick = () => {
      observer?.disconnect();
      callout.classList.remove("size-callout");
      guide.show(false);
    };
    get("guide").onclick = () => guide.show(true);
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
