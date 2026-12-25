
// import React from "react";
// import { Ban, Clock, ShieldCheck, Users, Wallet } from "lucide-react";
// import { birr } from "../format.js";

// const TONES = {
//   amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
//   emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
//   rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300",
//   sky: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
//   indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300",
// };

// // `stats` comes from the parent: null while loading
// export default function Stats({ stats }) {
//   const cards = [
//     { label: "Needs review", value: stats?.pendingReview, icon: Clock, tone: "amber" },
//     { label: "Active subscribers", value: stats?.pro, icon: ShieldCheck, tone: "emerald" },
//     { label: "Blocked users", value: stats?.blocked, icon: Ban, tone: "rose" },
//     { label: "Total users", value: stats?.users, icon: Users, tone: "sky" },
//     { label: "Revenue (not revoked)", value: stats ? birr(stats.revenue) : undefined, icon: Wallet, tone: "indigo" },
//   ];

//   return (
//     <section className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
//       {cards.map(({ label, value, icon: Icon, tone }) => (
//         <div
//           key={label}
//           className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
//         >
//           <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${TONES[tone]}`}>
//             <Icon className="h-5 w-5" />
//           </div>
//           {value === undefined ? (
//             <div className="h-7 w-16 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
//           ) : (
//             <p className="truncate text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
//           )}
//           <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
//         </div>
//       ))}
//     </section>
//   );
// }
import React from "react";
import { Ban, Clock, ShieldCheck, Users, Wallet } from "lucide-react";
import { birr } from "../format.js";
import { GRAD } from "../ui.js";

// `stats` comes from the parent: null while loading
export default function Stats({ stats }) {
  const cards = [
    { label: "Needs review", value: stats?.pendingReview, icon: Clock, grad: GRAD.amber, glow: "shadow-amber-500/30" },
    { label: "Active subscribers", value: stats?.pro, icon: ShieldCheck, grad: GRAD.emerald, glow: "shadow-emerald-500/30" },
    { label: "Blocked users", value: stats?.blocked, icon: Ban, grad: GRAD.rose, glow: "shadow-rose-500/30" },
    { label: "Total users", value: stats?.users, icon: Users, grad: GRAD.sky, glow: "shadow-sky-500/30" },
    { label: "Revenue (not revoked)", value: stats ? birr(stats.revenue) : undefined, icon: Wallet, grad: GRAD.violet, glow: "shadow-violet-500/30" },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ label, value, icon: Icon, grad, glow }, i) => (
        <div
          key={label}
          style={{ animationDelay: `${i * 70}ms` }}
          className="fade-up group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-slate-900/60"
        >
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-20 blur-2xl transition duration-300 group-hover:opacity-50"
            style={{ backgroundImage: grad }}
          />
          <div
            className={`relative mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg ${glow}`}
            style={{ backgroundImage: grad }}
          >
            <Icon className="h-6 w-6" />
          </div>

          {value === undefined ? (
            <div className="h-8 w-20 animate-pulse rounded-lg bg-slate-200 dark:bg-white/10" />
          ) : (
            <p className="relative truncate text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p>
          )}
          <p className="relative mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        </div>
      ))}
    </section>
  );
}