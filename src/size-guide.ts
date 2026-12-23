import { averageMeasurements, estimateSize, pastPurchases, sizeChart } from "./size-data";

export default function setupSizeGuide(dialog: HTMLDialogElement, apply: (index: number) => void) {
  const lang = document.documentElement.lang;
  const t = (es: string, en: string) => lang === "en" ? en : es;
  const get = <T extends HTMLElement = HTMLElement>(id: string) => dialog.querySelector<T>("#" + id)!;
  const fit = get<HTMLFormElement>("fit");
  const inputs = get("fit-inputs");
  const manual = get<HTMLFieldSetElement>("manual");
  const purchases = get<HTMLFieldSetElement>("purchases");
  const waist = get<HTMLInputElement>("waist");
  const hip = get<HTMLInputElement>("hip");
  const output = get("fit-result");
  const status = get("recommend");

  function clearResult() {
    output.hidden = true;
    inputs.hidden = false;
    status.textContent = "";
  }

  function selectMethod(useManual: boolean) {
    manual.hidden = manual.disabled = !useManual;
    purchases.hidden = purchases.disabled = useManual;
    get("use-manual").setAttribute("aria-pressed", String(useManual));
    get("use-history").setAttribute("aria-pressed", String(!useManual));
    clearResult();
  }

  function show(chart: boolean) {
    fit.hidden = chart;
    get("measure").hidden = !chart;
    get("history").setAttribute("aria-pressed", String(!chart));
    get("table").setAttribute("aria-pressed", String(chart));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  get("history").onclick = () => show(false);
  get("table").onclick = () => show(true);
  get("use-history").onclick = () => selectMethod(false);
  get("use-manual").onclick = () => selectMethod(true);
  get("edit-fit").onclick = () => {
    clearResult();
    (manual.disabled ? get("use-history") : waist).focus();
  };
  fit.oninput = clearResult;
  fit.onsubmit = (event) => {
    event.preventDefault();
    const items = Array.from(purchases.querySelectorAll<HTMLInputElement>("input:checked"),
      (input) => pastPurchases[Number(input.value)]);
    if (manual.disabled && !items.length) {
      status.textContent = t("Selecciona una prenda o ingresa tus medidas.", "Select a past purchase or enter your measurements.");
      return;
    }
    const measurements = manual.disabled
      ? averageMeasurements(items)
      : { waist: waist.valueAsNumber, hip: hip.valueAsNumber };
    const { index, size, position } = estimateSize(measurements, Number(get<HTMLSelectElement>("ease").value));
    const format = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
    const width = format.format(measurements.waist);
    const hips = format.format(measurements.hip);
    get("fit-size").textContent = String(size.label);
    get("fit-reference").textContent = t(`Cintura ${width} cm · Cadera ${hips} cm`, `Waist ${width} cm · Hips ${hips} cm`);
    const first = Math.max(0, Math.min(index - 1, sizeChart.length - 3));
    // Keep the entire marker inside the recommended size band, even near a boundary.
    const withinBand = Math.max(0.3, Math.min(0.7, position - index + 0.6));
    get("fit-marker").style.setProperty("--fit-position", `${(index - first + withinBand) * (100 / 3)}%`);
    get("fit-labels").replaceChildren(...sizeChart.slice(first, first + 3).map(({ label }) => {
      const tick = document.createElement("span");
      tick.textContent = String(label);
      tick.classList.toggle("is-recommended", label === size.label);
      return tick;
    }));
    get("apply-size").onclick = () => {
      apply(index);
      dialog.close();
    };
    status.textContent = "";
    inputs.hidden = true;
    output.hidden = false;
    dialog.scrollTop = 0;
    get("apply-size").focus({ preventScroll: true });
  };

  return { show };
}
