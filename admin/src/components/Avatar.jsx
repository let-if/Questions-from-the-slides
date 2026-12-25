// import React from "react";

// const COLORS = [
//   "bg-indigo-500",
//   "bg-violet-500",
//   "bg-sky-500",
//   "bg-emerald-500",
//   "bg-amber-500",
//   "bg-rose-500",
//   "bg-teal-500",
//   "bg-fuchsia-500",
// ];

// const SIZES = {
//   sm: "h-8 w-8 text-xs",
//   md: "h-10 w-10 text-sm",
//   lg: "h-12 w-12 text-base",
// };

// // first letter of the first two words (works for Amharic names too)
// function initialsOf(name) {
//   const words = String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
//   return words.map((w) => Array.from(w)[0]?.toUpperCase() ?? "").join("") || "?";
// }

// export default function Avatar({ name = "", size = "md" }) {
//   const hash = Array.from(String(name)).reduce((n, c) => n + c.charCodeAt(0), 0);
//   return (
//     <span
//       className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${
//         COLORS[hash % COLORS.length]
//       } ${SIZES[size] ?? SIZES.md}`}
//     >
//       {initialsOf(name)}
//     </span>
//   );
// }
import React from "react";

const PALETTES = [
  "linear-gradient(135deg, #818cf8, #4f46e5)",
  "linear-gradient(135deg, #a78bfa, #7c3aed)",
  "linear-gradient(135deg, #38bdf8, #2563eb)",
  "linear-gradient(135deg, #34d399, #059669)",
  "linear-gradient(135deg, #fbbf24, #f97316)",
  "linear-gradient(135deg, #fb7185, #e11d48)",
  "linear-gradient(135deg, #2dd4bf, #0d9488)",
  "linear-gradient(135deg, #e879f9, #c026d3)",
];

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-lg",
};

// first letter of the first two words (works for Amharic names too)
function initialsOf(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((w) => Array.from(w)[0]?.toUpperCase() ?? "").join("") || "?";
}

export default function Avatar({ name = "", size = "md" }) {
  const hash = Array.from(String(name)).reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <span
      style={{ backgroundImage: PALETTES[hash % PALETTES.length] }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white shadow-md ring-2 ring-white dark:ring-slate-900 ${
        SIZES[size] ?? SIZES.md
      }`}
    >
      {initialsOf(name)}
    </span>
  );
}