// Only animate new content. Without JS or with reduced motion everything stays visible.
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const running = new Map<Element, Animation>();
  const observer = new IntersectionObserver((entries) => {
    const siblings = new Map<Element, number>();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.matches(":focus-within")) continue;

      // Stagger siblings that arrive together, not entire lists on mobile.
      const parent = target.parentElement!;
      const index = siblings.get(parent) ?? 0;
      siblings.set(parent, index + 1);
      const tool = parent.classList.contains("cluster");
      const animation = target.animate(
        [
          {
            opacity: 0,
            translate: tool ? "0 12px" : "0 26px",
            scale: tool ? ".86" : "1",
          },
          { opacity: 1, translate: "0 0", scale: "1" },
        ],
        {
          duration: tool ? 470 : 770,
          delay: tool ? 80 + index * 26 : Math.min(index, 3) * 85,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "backwards",
        },
      );
      running.set(target, animation);
      animation.onfinish = animation.oncancel = () => running.delete(target);
    }
  });
  document
    .querySelectorAll(
      [
        "#proyectos > h2",
        ".grid > .card",
        ".skill-layout > *",
        ".cluster > button",
        ".history-heading",
        ".timeline > li",
        "footer .split > *",
        "article.wrap > h1",
        "article.wrap > .stack",
        "article.wrap > p",
        "article.wrap > .approach",
      ].join(","),
    )
    .forEach((element) => observer.observe(element));

  document.addEventListener("focusin", (event) => {
    if (!(event.target instanceof Node)) return;
    for (const [element, animation] of running) {
      if (element.contains(event.target)) animation.finish();
    }
  });
  reducedMotion.addEventListener(
    "change",
    () => {
      observer.disconnect();
      running.forEach((animation) => animation.cancel());
    },
    { once: true },
  );
}
