const clock = document.querySelector("time");
if (clock) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    hour: "numeric",
    minute: "2-digit",
  });
  const tick = () => (clock.textContent = formatter.format(new Date()));
  tick();
  setInterval(tick, 15000);
}
const globe = document.querySelector<HTMLCanvasElement>(".planet canvas")!;
let angle = 0,
  start = 0;
globe.onpointerdown = (e) => {
  start = e.clientX;
  globe.setPointerCapture(e.pointerId);
};
globe.onpointermove = (e) => {
  if (globe.hasPointerCapture(e.pointerId)) {
    angle += (e.clientX - start) * 0.01;
    start = e.clientX;
  }
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let scene: { destroy: () => void } | undefined;
let visible = false;
new IntersectionObserver(async ([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) {
    scene?.destroy();
    scene = undefined;
    return;
  }
  const { default: createGlobe } = await import("cobe");
  if (!visible || scene || !globe.getContext("webgl2")) return;
  scene = createGlobe(globe, {
    devicePixelRatio: 2,
    width: globe.clientWidth * 2,
    height: globe.clientHeight * 2,
    phi: angle,
    theta: 0.12,
    dark: 1,
    diffuse: 1.5,
    mapSamples: 18000,
    mapBrightness: 6,
    baseColor: [0.12, 0.12, 0.12],
    markerColor: [0.4, 0.9, 1],
    glowColor: [0.48, 0.48, 0.48],
    markers: [{ location: [-33.45, -70.66], size: 0.065 }],
    onRender(state) {
      state.width = globe.width;
      state.height = globe.height;
      state.phi = angle;
      if (!reduced.matches) angle += 0.002;
    },
  });
}).observe(globe);
