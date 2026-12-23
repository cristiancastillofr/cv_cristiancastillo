export type Measurements = { waist: number; hip: number };

// The purchase labels come from different simulated size charts.
export const pastPurchases = [
  { name: "Americanino", fit: ["Jeans básicos tiro medio", "Mid-rise jeans"], label: 38, waist: 73, hip: 103, shop: "Falabella Parque Arauco", date: "2025-11-21", seller: "Falabella", photo: "black" },
  { name: "Levi’s 511", fit: ["Jeans slim fit", "Slim-fit jeans"], label: 44, waist: 73, hip: 103, shop: "Falabella.com", date: "2025-09-24", seller: "Falabella", photo: "dark-blue" },
  { name: "Mango Matilda", fit: ["Jeans rectos", "Straight-leg jeans"], label: 40, waist: 77, hip: 107, shop: "Falabella.com", date: "2025-08-15", seller: "Falabella", photo: "blue" },
  { name: "Sybilla Skinny", fit: ["Jeans tiro alto", "High-rise jeans"], label: 38, waist: 69, hip: 99, shop: "Falabella Plaza Egaña", date: "2025-05-18", seller: "Falabella", photo: "light-blue" },
];

export const sizeChart = Array.from({ length: 7 }, (_, i) => ({
  label: 36 + i * 2,
  waist: 65 + i * 4,
  hip: 95 + i * 4,
}));

export function averageMeasurements(items: Measurements[]): Measurements {
  return {
    waist: items.reduce((sum, item) => sum + item.waist, 0) / items.length,
    hip: items.reduce((sum, item) => sum + item.hip, 0) / items.length,
  };
}

export function estimateSize({ waist, hip }: Measurements, ease = 0) {
  // Both columns of this chart increase by 4 cm per size. Project the two
  // measurements onto that scale, then pick the closest available size.
  const first = sizeChart[0];
  const positions = [(waist + ease - first.waist) / 4, (hip + ease - first.hip) / 4];
  const position = Math.max(0, Math.min(sizeChart.length - 1, (positions[0] + positions[1]) / 2));
  const index = Math.round(position);
  return { position, index, size: sizeChart[index] };
}
