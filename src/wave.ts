const canvas = document.querySelector("canvas");
if (canvas) {
  const ctx = canvas.getContext("2d")!;
  function draw(surface: HTMLCanvasElement) {
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    surface.width = width * scale;
    surface.height = height * scale;
    ctx.scale(scale, scale);
    ctx.globalCompositeOperation = "lighter";
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "#243b98");
    gradient.addColorStop(0.36, "#4668ed");
    gradient.addColorStop(0.65, "#2ae1cf");
    gradient.addColorStop(1, "#218cea");
    ctx.fillStyle = gradient;
    ctx.strokeStyle = gradient;
    for (let row = 0; row < 92; row++) {
      const z = row / 92;
      ctx.beginPath();
      for (let x = 0; x < width; x += 5) {
        const u = x / width;
        const y =
          height *
          (0.54 +
            0.23 * Math.sin(7 * u + z * 2.8) +
            0.13 * Math.sin(10 * u - z * 3) +
            0.34 * (z - 0.5));
        ctx.lineTo(x, y);
        ctx.globalAlpha = 0.32 + 0.55 * Math.pow(Math.cos(z * 7 + u * 4), 4);
        const radius = 0.55 + z * 0.95;
        ctx.fillRect(x, y, radius, radius);
      }
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }
  new ResizeObserver(() => draw(canvas)).observe(canvas);
}
