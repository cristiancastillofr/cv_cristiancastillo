class OperationsDashboard extends HTMLElement {
  #observer?: IntersectionObserver;
  #events?: AbortController;
  #dialog!: HTMLDialogElement;
  #dialogContent!: HTMLElement;
  #panel!: HTMLElement;
  #marks: (HTMLElement | SVGElement)[] = [];

  connectedCallback() {
    this.#dialog = this.querySelector<HTMLDialogElement>(".ops-dialog")!;
    this.#dialogContent = this.querySelector<HTMLElement>("[data-ops-dialog-content]")!;
    this.#panel = this.querySelector<HTMLElement>('[data-ops-panel="waterfall"]')!;
    this.#marks = Array.from(this.querySelectorAll("[data-ops-stage], [data-ops-shape], [data-ops-incident]"));
    this.#events = new AbortController();
    const { signal } = this.#events;
    this.addEventListener("click", this.#handleClick, { signal });
    this.addEventListener("pointerover", (event) => {
      if (event.pointerType === "mouse") this.#preview(event.target);
    }, { signal });
    this.addEventListener("pointerout", (event) => {
      if (event.pointerType === "mouse") this.#preview(event.relatedTarget);
    }, { signal });
    this.addEventListener("focusin", (event) => this.#preview(event.target), { signal });
    this.addEventListener("focusout", (event) => this.#preview(event.relatedTarget), { signal });
    this.#dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      this.#dialog.close();
    }, { signal });

    const visuals = this.querySelectorAll<HTMLElement>(".ops-flow, .ops-plot");
    if ("IntersectionObserver" in window) {
      this.#observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio < .15) continue;
          entry.target.closest("[data-ops-panel]")!.setAttribute("data-ops-ready", "");
          this.#observer?.unobserve(entry.target);
        }
      }, { threshold: .15 });
      this.setAttribute("data-ops-observing", "");
      visuals.forEach((visual) => this.#observer!.observe(visual));
    } else {
      this.querySelectorAll("[data-ops-panel]").forEach((panel) => panel.setAttribute("data-ops-ready", ""));
    }
  }

  disconnectedCallback() {
    this.#events?.abort();
    this.#observer?.disconnect();
  }

  #handleClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("button");
    if (!button) return;
    const { opsStage, opsIncident, opsClose } = button.dataset;
    if (opsStage !== undefined) this.#selectStage(opsStage, true);
    else if (opsIncident !== undefined) this.#showIncident(opsIncident);
    else if (opsClose !== undefined) this.#dialog.close();
  };

  #matchesStage(mark: HTMLElement | SVGElement, stage: string) {
    const { opsStage, opsShape, opsIncident, opsNode } = mark.dataset;
    return [opsStage, opsShape, opsIncident, opsNode].includes(stage);
  }

  #preview(target: EventTarget | null) {
    const mark = target instanceof Element ? target.closest<HTMLElement>("[data-ops-stage], [data-ops-incident]") : null;
    const stage = mark && this.contains(mark) ? mark.dataset.opsStage ?? mark.dataset.opsIncident : undefined;
    this.#marks.forEach((item) => {
      item.classList.toggle("is-preview", stage !== undefined && stage !== "after-sales" && this.#matchesStage(item, stage));
    });
  }

  #selectStage(stage: string, announce: boolean) {
    this.#marks.forEach((mark) => {
      mark.classList.toggle("is-active", this.#matchesStage(mark, stage));
      if (mark.dataset.opsStage !== undefined) mark.setAttribute("aria-pressed", String(mark.dataset.opsStage === stage));
    });
    const details = Array.from(this.#panel.querySelectorAll<HTMLElement>("[data-ops-detail]"));
    details.forEach((detail) => { detail.hidden = detail.dataset.opsDetail !== stage; });
    const selected = details.find((detail) => !detail.hidden)!;
    if (announce) {
      const heading = selected.querySelector("h4")!.textContent;
      const values = Array.from(selected.querySelectorAll("dt, dd"), (value) => value.textContent).join(" · ");
      this.querySelector("[data-ops-announcement]")!.textContent = `${heading} · ${values}`;
    }
    return selected;
  }

  #showIncident(incident: string) {
    const selected = incident === "after-sales"
      ? this.querySelector<HTMLTemplateElement>("[data-ops-after-sales]")!.content.cloneNode(true)
      : this.#selectStage(incident, false).cloneNode(true);
    this.#dialogContent.replaceChildren(selected);
    this.#dialogContent.querySelector("h4")!.id = "ops-dialog-title";
    this.#dialog.showModal();
  }
}

customElements.define("operations-dashboard", OperationsDashboard);
