import setupSizeGuide from "./size-guide";

export default function init(reset: () => void) {
  const t = (es: string, en: string) =>
    document.documentElement.lang === "en" ? en : es;
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const dialog = document.querySelector<HTMLDialogElement>(".lab dialog")!;
  get("reset").onclick = reset;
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
}
