class CompetitiveAlerts extends HTMLElement {
  private listeners?: AbortController;
  private observer?: IntersectionObserver;

  connectedCallback() {
    const tabList = this.querySelector<HTMLElement>('[role="tablist"]')!;
    const tabs = [...tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const panels = [...this.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    const hands = tabs.map((tab) => tab.querySelector<HTMLImageElement>(".competitive-hand"));
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    let nextHint = 1;

    const select = (index: number) => {
      if (index >= nextHint) nextHint = index + 1;
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[position].hidden = !active;
        const hand = hands[position];
        if (hand) hand.hidden = position !== nextHint;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(index), { signal });
    });
    tabList.addEventListener("keydown", (event) => {
      const current = tabs.findIndex((tab) => tab === event.target);
      if (current === -1) return;

      let next: number;
      switch (event.key) {
        case "ArrowLeft":
          next = (current + tabs.length - 1) % tabs.length;
          break;
        case "ArrowRight":
          next = (current + 1) % tabs.length;
          break;
        case "Home":
          next = 0;
          break;
        case "End":
          next = tabs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    }, { signal });

    select(0);
    tabList.hidden = false;
    this.observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      this.setAttribute("data-visible", "");
      this.observer?.disconnect();
    });
    this.observer.observe(tabList);
  }

  disconnectedCallback() {
    this.listeners?.abort();
    this.observer?.disconnect();
  }
}

customElements.define("competitive-alerts", CompetitiveAlerts);
