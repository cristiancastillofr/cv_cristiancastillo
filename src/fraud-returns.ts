class FraudReturns extends HTMLElement {
  private listeners?: AbortController;

  connectedCallback() {
    this.listeners?.abort();
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    const form = this.querySelector<HTMLFormElement>("[data-fraud-form]")!;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const partners = this.querySelectorAll<HTMLElement>("[data-fraud-partner]");
    const scenarios = this.querySelectorAll<HTMLButtonElement>("[data-fraud-case]");
    const outcomes = this.querySelectorAll<HTMLButtonElement>("[data-fraud-outcome]");
    const standard = this.querySelector<HTMLElement>("[data-fraud-standard]")!;
    const review = this.querySelector<HTMLElement>("[data-fraud-review]")!;
    const actions = this.querySelector<HTMLElement>("[data-fraud-actions]")!;
    const status = this.querySelector<HTMLElement>("[data-fraud-status]")!;
    const ticket = this.querySelector<HTMLElement>("[data-fraud-ticket]")!;
    let requiresReview = false;

    const clearOutcome = () => {
      outcomes.forEach((button) => button.setAttribute("aria-pressed", "false"));
      delete status.dataset.outcome;
    };

    const clearRequest = () => {
      ticket.hidden = true;
      actions.hidden = true;
      clearOutcome();
      status.textContent = status.dataset.pending!;
    };

    const applyScenario = (next: boolean) => {
      requiresReview = next;
      form.reset();
      submit.disabled = true;
      partners.forEach((option) => {
        option.hidden = next;
        option.querySelector("input")!.disabled = next;
      });
      scenarios.forEach((button) => {
        button.setAttribute("aria-pressed", String((button.dataset.fraudCase === "review") === next));
      });
      standard.hidden = next;
      review.hidden = !next;
      clearRequest();
    };

    scenarios.forEach((button) => {
      button.addEventListener("click", () => {
        const next = button.dataset.fraudCase === "review";
        if (next !== requiresReview) applyScenario(next);
      }, { signal });
    });

    form.addEventListener("change", () => {
      clearRequest();
      submit.disabled = false;
    }, { signal });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const point = new FormData(form).get("location");
      if (typeof point !== "string") return;
      clearOutcome();
      ticket.hidden = false;
      actions.hidden = !requiresReview;
      status.textContent = requiresReview ? status.dataset.inspect! : `${status.dataset.accepted} ${point}.`;
    }, { signal });

    outcomes.forEach((button) => {
      button.addEventListener("click", () => {
        clearOutcome();
        button.setAttribute("aria-pressed", "true");
        status.dataset.outcome = button.dataset.fraudOutcome!;
        status.textContent = button.dataset.message!;
      }, { signal });
    });
    applyScenario(false);
  }

  disconnectedCallback() {
    this.listeners?.abort();
  }
}

customElements.define("fraud-returns", FraudReturns);
