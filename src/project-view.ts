import setupReviews from "./reviews";
import setupShop from "./shopping";
import setupDashboard from "./simulate";

function initDemo(root: HTMLElement, reset: () => void) {
  if (root.querySelector(".reviews")) setupReviews();
  else if (root.querySelector(".lab")) setupShop(reset);
  else setupDashboard();
}

const sheet = document.querySelector<HTMLDialogElement>("#project-view");
if (sheet) {
  const content = sheet.querySelector<HTMLElement>(".project-content")!;
  const title = document.title;
  const back = sheet.querySelector<HTMLAnchorElement>(".back-projects")!;
  const steps = [...sheet.querySelectorAll<HTMLAnchorElement>("[data-project-step]")];
  const cards = [...document.querySelectorAll<HTMLAnchorElement>(".grid .card")];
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
      const target = cards[(current + direction + cards.length) % cards.length];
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
    step.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const template = templates.get(step.href);
      if (!template) return;
      event.preventDefault();
      // Keep one history entry for the project view so Back returns to the grid.
      history.replaceState({ project: true }, "", step.href);
      openProject(template);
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
