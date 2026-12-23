class SalesDashboard extends HTMLElement {
  #views: HTMLElement[] = [];
  #kpis: HTMLElement[] = [];
  #tabs: HTMLButtonElement[] = [];
  #deck!: HTMLElement;
  #play!: HTMLButtonElement;
  #observer?: IntersectionObserver;
  #listeners?: AbortController;
  #progress?: Animation;
  #active = 0;
  #inView = false;
  #autoplay = false;
  #hovering = false;
  #chartFocused = false;
  #motion = matchMedia("(prefers-reduced-motion: reduce)");

  connectedCallback() {
    this.#views = Array.from(this.querySelectorAll<HTMLElement>("[data-sales-view]"));
    this.#kpis = Array.from(this.querySelectorAll<HTMLElement>("[data-sales-kpis]"));
    this.#tabs = Array.from(this.querySelectorAll<HTMLButtonElement>("[data-sales-tab]"));
    this.#deck = this.querySelector<HTMLElement>(".sales-deck")!;
    this.#play = this.querySelector<HTMLButtonElement>("[data-sales-play]")!;
    this.#autoplay = !this.#motion.matches;
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;

    this.addEventListener("click", this.#handleClick, { signal });
    this.#deck.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      this.#hovering = true;
      this.#syncPlayback();
    }, { signal });
    this.#deck.addEventListener("pointerleave", () => {
      this.#hovering = false;
      this.#syncPlayback();
    }, { signal });
    this.#deck.addEventListener("pointerover", (event) => {
      if (event.pointerType === "mouse") this.#highlight(this.#mark(event.target));
    }, { signal });
    this.#deck.addEventListener("focusin", (event) => {
      this.#chartFocused = true;
      this.#highlight(this.#mark(event.target));
      this.#syncPlayback();
    }, { signal });
    this.#deck.addEventListener("focusout", (event) => {
      if (event.relatedTarget instanceof Node && this.#deck.contains(event.relatedTarget)) return;
      this.#chartFocused = false;
      this.#syncPlayback();
    }, { signal });
    document.addEventListener("visibilitychange", this.#syncPlayback, { signal });
    this.#motion.addEventListener("change", (event) => {
      if (event.matches) this.#autoplay = false;
      this.#syncPlayback();
    }, { signal });

    if ("IntersectionObserver" in window) {
      this.#observer = new IntersectionObserver(([entry]) => {
        this.#inView = entry.isIntersecting;
        if (this.#inView) this.setAttribute("data-sales-ready", "");
        this.#syncPlayback();
      });
      this.#observer.observe(this.#deck);
    } else {
      this.#inView = true;
      this.setAttribute("data-sales-ready", "");
    }
    this.#startProgress();
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#observer?.disconnect();
    this.#progress?.cancel();
    this.#inView = this.#hovering = this.#chartFocused = false;
  }

  #show(index: number) {
    if (!this.#views[index] || index === this.#active) return;
    this.#views[this.#active].inert = true;
    this.#kpis[this.#active].inert = true;
    this.#tabs[this.#active].removeAttribute("aria-current");
    this.#active = index;
    this.#views[index].inert = false;
    this.#kpis[index].inert = false;
    this.#tabs[index].setAttribute("aria-current", "true");
    this.#startProgress();
  }

  #startProgress() {
    this.#progress?.cancel();
    const line = this.#tabs[this.#active].querySelector(".sales-tab-progress")!;
    this.#progress = line.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: 3000, fill: "forwards" },
    );
    this.#progress.onfinish = this.#syncPlayback;
    this.#syncPlayback();
  }

  #syncPlayback = () => {
    this.#play.setAttribute("aria-pressed", String(this.#autoplay));
    if (!this.#autoplay || !this.#inView || document.hidden || this.#hovering || this.#chartFocused) {
      if (this.#progress?.playState === "running") this.#progress.pause();
      return;
    }
    if (this.#progress?.playState === "finished") this.#show((this.#active + 1) % this.#views.length);
    else this.#progress?.play();
  };

  #mark(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement | SVGElement>("[data-sales-mark]") : null;
  }

  #highlight(mark: HTMLElement | SVGElement | null) {
    if (!mark) return;
    const index = mark.dataset.salesMark;
    const chart = mark.closest<HTMLElement>("[data-sales-chart]")!;
    const charts = chart.dataset.salesChart === "category" ? this.querySelectorAll('[data-sales-chart="category"]') : [chart];
    for (const view of charts) {
      view.querySelectorAll<HTMLButtonElement>("button[data-sales-mark]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.salesMark === index));
      });
      view.querySelectorAll<SVGElement>("[data-sales-shape]").forEach((shape) => {
        shape.classList.toggle("is-active", shape.dataset.salesShape === index);
      });
      view.querySelectorAll<HTMLElement>("[data-sales-reading]").forEach((reading) => {
        reading.inert = reading.dataset.salesReading !== index;
      });
    }
  }

  #handleClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-sales-play]")) {
      this.#autoplay = !this.#autoplay;
    } else {
      const tab = target.closest<HTMLButtonElement>("[data-sales-tab]");
      const mark = this.#mark(target);
      if (!tab && !mark) return;
      this.#autoplay = false;
      if (tab) this.#show(Number(tab.dataset.salesTab));
      else this.#highlight(mark);
    }
    this.#syncPlayback();
  };
}

customElements.define("sales-dashboard", SalesDashboard);
