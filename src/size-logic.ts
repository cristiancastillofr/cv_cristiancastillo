class SizeCalculation extends HTMLElement {
  #observer?: IntersectionObserver;

  connectedCallback() {
    this.setAttribute("data-ready", "");
    if (!("IntersectionObserver" in window)) {
      this.setAttribute("data-visible", "");
      return;
    }
    this.#observer = new IntersectionObserver(([entry]) => {
      this.toggleAttribute("data-visible", entry.isIntersecting);
    });
    this.#observer.observe(this);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }
}

customElements.define("size-calculation", SizeCalculation);
