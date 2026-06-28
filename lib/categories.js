// Central list of waste categories so the form, dashboard, and stats stay in sync.
export const WASTE_CATEGORIES = [
  { value: "Plastic", label: "Plastic", color: "#3b82f6" },
  { value: "E-Waste", label: "E-Waste", color: "#f59e0b" },
  { value: "Organic", label: "Organic", color: "#22c55e" },
  { value: "Paper", label: "Paper", color: "#a855f7" },
  { value: "Glass", label: "Glass", color: "#06b6d4" },
  { value: "Metal", label: "Metal", color: "#ef4444" },
];

export function categoryColor(category) {
  const found = WASTE_CATEGORIES.find((c) => c.value === category);
  return found ? found.color : "#6b7280";
}
