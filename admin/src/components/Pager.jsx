// import React from "react";
// import { ChevronLeft, ChevronRight } from "lucide-react";

// const btn =
//   "inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

// export default function Pager({ page, total, limit, noun, onPage }) {
//   const pages = Math.max(1, Math.ceil(total / limit));
//   const from = total === 0 ? 0 : (page - 1) * limit + 1;
//   const to = Math.min(total, page * limit);

//   return (
//     <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
//       <p className="text-sm text-slate-500 dark:text-slate-400">
//         {total === 0 ? `No ${noun}s` : `Showing ${from}–${to} of ${total} ${noun}${total === 1 ? "" : "s"}`}
//       </p>
//       <div className="flex items-center gap-2">
//         <button className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
//           <ChevronLeft className="h-4 w-4" /> Prev
//         </button>
//         <span className="min-w-14 text-center text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300">
//           {page} / {pages}
//         </span>
//         <button className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)}>
//           Next <ChevronRight className="h-4 w-4" />
//         </button>
//       </div>
//     </div>
//   );
// }
import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ghostBtn } from "../ui.js";

export default function Pager({ page, total, limit, noun, onPage }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        {total === 0 ? `No ${noun}s` : `Showing ${from}–${to} of ${total} ${noun}${total === 1 ? "" : "s"}`}
      </p>
      <div className="flex items-center gap-2">
        <button className={`${ghostBtn} py-2.5`} disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>
        <span className="min-w-[4rem] rounded-xl bg-slate-100 px-3 py-2 text-center text-sm font-bold tabular-nums text-slate-700 dark:bg-white/5 dark:text-slate-200">
          {page} / {pages}
        </span>
        <button className={`${ghostBtn} py-2.5`} disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}