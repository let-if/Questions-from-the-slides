// first letter of the first two words (works for Amharic too)
export function initialsOf(name?: string | null) {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((w) => Array.from(w)[0]?.toUpperCase() ?? "").join("") || "?";
}