import setupReviews from "./reviews";
import setupShop from "./shopping";
import "./size-logic";
import "./after-sales";
import "./sales";
import "./operations";
import "./fraud-returns";
import "./competitive-alerts";

function initDemo(root: HTMLElement, reset: () => void) {
  if (root.querySelector(".reviews")) setupReviews();
  else if (root.querySelector(".lab")) setupShop(reset);
}

const sheet = document.querySelector<HTMLDialogElement>("#project-view");
if (sheet) {
  const content = sheet.querySelector<HTMLElement>(".project-content")!;
  const navigation = sheet.querySelector<HTMLElement>(".project-nav")!;
  const title = document.title;
  const back = sheet.querySelector<HTMLAnchorElement>(".back-projects")!;
  const steps = [...sheet.querySelectorAll<HTMLAnchorElement>("[data-project-step]")];
  const grid = document.querySelector<HTMLElement>("#proyectos .grid")!;
  const cards = [...grid.querySelectorAll<HTMLAnchorElement>("a.card")];
  const cardTitles = cards.map((card) => card.querySelector("h3")!);
  let lastGridWidth = 0;

  function fitCardTitles() {
    cardTitles.forEach((title) => title.style.removeProperty("font-size"));
    const sizes = cardTitles.map((title) => {
      const { clientWidth, scrollWidth } = title;
      if (!clientWidth || scrollWidth <= clientWidth) return;
      const fontSize = parseFloat(getComputedStyle(title).fontSize);
      return `${fontSize * (clientWidth - 1) / scrollWidth}px`;
    });
    cardTitles.forEach((title, index) => {
      if (sizes[index]) title.style.fontSize = sizes[index];
    });
  }

  new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width === lastGridWidth) return;
    lastGridWidth = width;
    fitCardTitles();
  }).observe(grid);
  void document.fonts.ready.then(fitCardTitles);

  const templates = new Map<string, HTMLTemplateElement>();
  for (const template of document.querySelectorAll<HTMLTemplateElement>(
    "template[data-project]",
  )) {
    const card = document.getElementById(
      "card-" + template.dataset.project,
    ) as HTMLAnchorElement;
    templates.set(card.href, template);
  }
  let source: HTMLAnchorElement | null = null;
  let changingProject = false;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const easeOut = "cubic-bezier(.22, 1, .36, 1)";

  function openProject(template: HTMLTemplateElement) {
    const slug = template.dataset.project!;
    function render() {
      content.replaceChildren(template.content.cloneNode(true));
      initDemo(content, render);
    }
    render();
    const heading = content.querySelector("h1")!;
    document.title = heading.textContent?.trim() + " · Cristian Castillo";
    const current = cards.findIndex((card) => card.id === "card-" + slug);
    for (const step of steps) {
      const direction = step.dataset.projectStep === "previous" ? -1 : 1;
      const target = cards[current + direction];
      step.hidden = !target;
      if (!target) {
        step.removeAttribute("href");
        step.removeAttribute("title");
        continue;
      }
      step.href = target.href;
      step.title = target.querySelector("h3")!.textContent!.trim();
    }
    back.hash = "card-" + slug;
    if (!sheet!.open) sheet!.showModal();
    sheet!.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }

  // Keep real links for sharing, new tabs and browsers without dialog support.
  document.querySelector("main")!.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !sheet.showModal ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const template = templates.get(link.href);
    if (!template) return;
    event.preventDefault();
    source = link;
    history.pushState({ project: true }, "", link.href);
    openProject(template);
  });

  for (const step of steps) {
    step.addEventListener("click", async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const template = templates.get(step.href);
      if (!template) return;
      event.preventDefault();
      if (changingProject) return;

      const destination = step.href;
      const currentUrl = location.href;
      const direction = step.dataset.projectStep === "previous" ? -1 : 1;
      const animate = !reducedMotion.matches;
      changingProject = true;
      try {
        if (animate) {
          step.animate(
            [{ backgroundColor: "#62ead23d", scale: .95 }, { backgroundColor: "#62ead200", scale: 1 }],
            { duration: 340, easing: easeOut },
          );
          const departure = content.animate(
            [{ opacity: 1, translate: "0" }, { opacity: .45, translate: `${-direction * 14}px` }],
            { duration: 105, easing: "ease-in", fill: "forwards" },
          );
          await departure.finished.catch(() => {});
          departure.cancel();
        }
        if (!sheet.open || location.href !== currentUrl) return;

        const previousWidth = navigation.getBoundingClientRect().width;
        // Keep one history entry so Back returns to the grid.
        history.replaceState({ project: true }, "", destination);
        openProject(template);

        if (animate) {
          const nextWidth = navigation.getBoundingClientRect().width;
          if (Math.abs(previousWidth - nextWidth) > 1) {
            navigation.animate(
              [{ width: `${previousWidth}px` }, { width: `${nextWidth}px` }],
              { duration: 280, easing: easeOut },
            );
          }
          const arrival = content.animate(
            [{ opacity: .45, translate: `${direction * 18}px` }, { opacity: 1, translate: "0" }],
            { duration: 280, easing: easeOut },
          );
          await arrival.finished.catch(() => {});
        }
      } finally {
        changingProject = false;
      }
    });
  }
  back.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        source?.closest(".skill-info")) return;
    event.preventDefault();
    history.back();
  });
  sheet.addEventListener("cancel", (event) => {
    event.preventDefault();
    history.back();
  });
  window.addEventListener("popstate", (event) => {
    if (event.state?.project) {
      const template = templates.get(location.href);
      if (template) openProject(template);
    } else if (sheet.open) {
      sheet.close();
      content.replaceChildren();
      document.title = title;
      source?.focus({ preventScroll: true });
    }
  });
} else {
  initDemo(document.body, () => location.reload());
}
