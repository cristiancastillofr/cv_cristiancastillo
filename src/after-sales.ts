class AfterSalesDemo extends HTMLElement {
  #scenes: HTMLElement[] = [];
  #chapters: HTMLElement[] = [];
  #exampleSegments: HTMLElement[] = [];
  #contexts: HTMLElement[] = [];
  #active = 0;
  #context = 0;
  #contextCount = 0;
  #previous!: HTMLButtonElement;
  #next!: HTMLButtonElement;
  #usedNavigation = false;
  #contextInView = false;
  #contextTimer?: number;
  #transition?: Animation;
  #observer?: IntersectionObserver;
  #listeners?: AbortController;
  #motion = matchMedia("(prefers-reduced-motion: reduce)");

  connectedCallback() {
    this.#scenes = Array.from(this.querySelectorAll<HTMLElement>("[data-scene]"));
    this.#chapters = Array.from(this.querySelectorAll<HTMLElement>("[data-chapter]"));
    this.#exampleSegments = Array.from(this.querySelectorAll<HTMLElement>("[data-chapter-example]"));
    this.#contexts = Array.from(this.querySelectorAll<HTMLElement>("[data-context]"));
    this.#contextCount = this.querySelectorAll(".post-sale-order-status span[data-context]").length;
    this.#previous = this.querySelector<HTMLButtonElement>("[data-prev]")!;
    this.#next = this.querySelector<HTMLButtonElement>("[data-next]")!;
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    this.addEventListener("click", this.#handleClick, { signal });
    this.addEventListener("change", this.#handleChange, { signal });
    this.addEventListener("submit", this.#handleSubmit, { signal });
    document.addEventListener("visibilitychange", this.#scheduleContext, { signal });
    this.#motion.addEventListener("change", this.#setMotion, { signal });
    this.#setMotion();

    if ("IntersectionObserver" in window) {
      this.#observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === this.#next) {
            this.toggleAttribute("data-cue", entry.isIntersecting && !this.#usedNavigation);
          } else {
            this.#contextInView = entry.isIntersecting;
            this.#scheduleContext();
          }
        }
      });
      this.#observer.observe(this.#next);
      this.#observer.observe(this.querySelector(".post-sale-redesign")!);
    } else {
      this.#contextInView = true;
      this.toggleAttribute("data-cue", !this.#usedNavigation);
    }
    this.#scheduleContext();
  }

  disconnectedCallback() {
    this.#listeners?.abort();
    this.#observer?.disconnect();
    clearTimeout(this.#contextTimer);
    this.#transition?.cancel();
  }

  #show(index: number) {
    const scene = this.#scenes[index];
    if (!scene || index === this.#active) return;
    const direction = Math.sign(index - this.#active);
    this.#usedNavigation = true;
    this.removeAttribute("data-cue");
    this.#scenes[this.#active].inert = true;
    this.#active = index;
    scene.inert = false;
    this.#chapters.forEach((chapter) => {
      if (chapter.dataset.chapter === scene.dataset.stage) chapter.setAttribute("aria-current", "step");
      else chapter.removeAttribute("aria-current");
    });
    this.#exampleSegments.forEach((segment) => {
      const current = segment.dataset.chapterExample === scene.dataset.scene;
      if (current) segment.setAttribute("aria-current", "true");
      else segment.removeAttribute("aria-current");
    });
    const focused = this.ownerDocument.activeElement;
    this.#previous.disabled = index === 0;
    this.#next.disabled = index === this.#scenes.length - 1;
    if (focused === this.#previous && this.#previous.disabled) this.#next.focus({ preventScroll: true });
    if (focused === this.#next && this.#next.disabled) this.#previous.focus({ preventScroll: true });
    this.#transition?.cancel();
    if (!this.#motion.matches) {
      this.#transition = scene.animate(
        [{ opacity: .25, translate: `${direction * 9}px 0` }, { opacity: 1, translate: "0 0" }],
        { duration: 280, easing: "cubic-bezier(.22, 1, .36, 1)" },
      );
    }
    this.querySelector("[data-announcement]")!.textContent = `${index + 1}/${this.#scenes.length} · ${scene.dataset.title}`;
    this.#context = 0;
    this.#renderContexts();
    this.#scheduleContext();
  }

  #setMotion = () => {
    this.#transition?.cancel();
    this.#renderContexts();
    this.#scheduleContext();
  };

  #renderContexts() {
    this.#contexts.forEach((text) => {
      text.inert = Number(text.dataset.context) !== this.#context;
    });
  }

  #advanceContext() {
    this.#context = (this.#context + 1) % this.#contextCount;
    this.#renderContexts();
    if (!this.#motion.matches) {
      // Animate the text, leaving the form controls and row positions in place.
      this.#contexts.filter((text) => !text.inert).forEach((text) => {
        text.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
      });
    }
  }

  #scheduleContext = () => {
    clearTimeout(this.#contextTimer);
    if (this.#scenes[this.#active].dataset.scene !== "new" || !this.#contextInView || this.#motion.matches || document.hidden) return;
    this.#contextTimer = window.setTimeout(() => {
      this.#advanceContext();
      this.#scheduleContext();
    }, 2600);
  };

  #handleClick = async (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!button) return;
    const destination = button.dataset.chapterLink ?? button.dataset.chapterExample;
    if (button === this.#previous) {
      this.#show(this.#active - 1);
    } else if (button === this.#next) {
      this.#show(this.#active + 1);
    } else if (destination) {
      this.#show(this.#scenes.findIndex((scene) => scene.dataset.scene === destination));
    } else if (button.hasAttribute("data-context-next")) {
      this.#advanceContext();
    } else if (button.dataset.message) {
      let message = button.dataset.message;
      if (button.dataset.copy) {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
        } catch {
          message = button.dataset.copy;
        }
      }
      this.#feedback(button, message);
    }
  };

  #handleChange = (event: Event) => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement)) return;
    if (control.name === "color") this.querySelector("[data-selected-color]")!.textContent = control.value;
    const feedback = control.closest(".post-sale-screen")?.querySelector<HTMLElement>(".post-sale-feedback");
    if (feedback) feedback.hidden = true;
  };

  #handleSubmit = (event: SubmitEvent) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.dataset.feedback) return;
    event.preventDefault();
    const values = new FormData(form);
    const detail = form.dataset.include?.split(" ").map((name) => values.get(name)).filter(Boolean).join(" · ");
    this.#feedback(form, detail ? `${form.dataset.feedback} ${detail}` : form.dataset.feedback);
  };

  #feedback(control: HTMLElement, message: string) {
    const output = control.closest(".post-sale-screen")!.querySelector<HTMLElement>(".post-sale-feedback")!;
    output.hidden = false;
    output.textContent = message;
  }
}

customElements.define("after-sales-demo", AfterSalesDemo);
