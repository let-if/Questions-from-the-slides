
// import React, { useCallback, useEffect, useState } from "react";
// import { AlertTriangle, Ban, Check, ExternalLink, ImageIcon, Inbox, RefreshCw, Search, Undo2 } from "lucide-react";
// import { api } from "../api.js";
// import Avatar from "../components/Avatar.jsx";
// import Badge from "../components/Badge.jsx";
// import BlockDialog from "../components/BlockDialog.jsx";
// import Pager from "../components/Pager.jsx";
// import ScreenshotViewer from "../components/ScreenshotViewer.jsx";
// import { birr, dateOnly, dateTime, METHOD_LABEL, PLAN_LABEL } from "../format.js";

// const FILTERS = [
//   ["review", "Needs review"],
//   ["checked", "Checked"],
//   ["blocked", "Blocked"],
//   ["all", "All"],
// ];

// const EMPTY_TEXT = {
//   review: ["All caught up", "No payment is waiting for your review."],
//   checked: ["Nothing checked yet", "Payments you mark as checked appear here."],
//   blocked: ["No blocked payments", "Payments of blocked users appear here."],
//   all: ["No payments yet", "They appear here as soon as someone subscribes."],
// };

// const ghostBtn =
//   "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

// function StatusBadge({ p }) {
//   if (p.status === "REVOKED") return <Badge tone="rose" dot>Blocked</Badge>;
//   if (p.reviewedAt) return <Badge tone="emerald" dot>Checked</Badge>;
//   return <Badge tone="amber" dot>Needs review</Badge>;
// }

// export default function Payments({ onChanged, pending = 0 }) {
//   const [filter, setFilter] = useState("review");
//   const [q, setQ] = useState("");
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [data, setData] = useState({ items: [], total: 0, limit: 20 });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [blockTarget, setBlockTarget] = useState(null);
//   const [shot, setShot] = useState(null);
//   const [busyId, setBusyId] = useState(null);

//   // wait a moment after typing before searching
//   useEffect(() => {
//     const t = setTimeout(() => {
//       setSearch(q.trim());
//       setPage(1);
//     }, 350);
//     return () => clearTimeout(t);
//   }, [q]);

//   const load = useCallback(
//     async (silent) => {
//       if (!silent) setLoading(true);
//       try {
//         setData(await api.payments({ status: filter, q: search, page }));
//         setError("");
//       } catch (e) {
//         setError(e.message || "Could not load payments");
//       } finally {
//         setLoading(false);
//       }
//     },
//     [filter, search, page]
//   );

//   useEffect(() => {
//     load(false);
//   }, [load]);

//   // new payments appear by themselves
//   useEffect(() => {
//     const id = setInterval(() => load(true), 30000);
//     return () => clearInterval(id);
//   }, [load]);

//   async function markChecked(p) {
//     setBusyId(p.id);
//     try {
//       await api.review(p.id);
//       await load(true);
//       onChanged();
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setBusyId(null);
//     }
//   }

//   async function unblock(p) {
//     if (!window.confirm(`Unblock ${p.user.name} and restore the subscription?`)) return;
//     setBusyId(p.id);
//     try {
//       await api.unblockUser(p.user.id);
//       await load(true);
//       onChanged();
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setBusyId(null);
//     }
//   }

//   const [emptyTitle, emptyText] = EMPTY_TEXT[filter];

//   return (
//     <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
//       {/* filters + search */}
//       <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//         <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
//           {FILTERS.map(([key, label]) => {
//             const active = filter === key;
//             return (
//               <button
//                 key={key}
//                 onClick={() => {
//                   setFilter(key);
//                   setPage(1);
//                 }}
//                 className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
//                   active
//                     ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
//                     : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
//                 }`}
//               >
//                 {label}
//                 {key === "review" && pending > 0 ? (
//                   <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{pending}</span>
//                 ) : null}
//               </button>
//             );
//           })}
//         </div>

//         <div className="flex items-center gap-2">
//           <div className="relative flex-1 lg:w-80 lg:flex-none">
//             <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//             <input
//               value={q}
//               onChange={(e) => setQ(e.target.value)}
//               placeholder="Search name, email or reference"
//               className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
//             />
//           </div>
//           <button onClick={() => load(false)} className={`${ghostBtn} h-10 px-3.5`} aria-label="Refresh">
//             <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
//             <span className="hidden sm:inline">Refresh</span>
//           </button>
//         </div>
//       </div>

//       {error ? (
//         <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
//           {error}
//         </p>
//       ) : null}

//       {/* list */}
//       <div className="mt-5 space-y-3">
//         {loading ? (
//           [0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />)
//         ) : data.items.length === 0 ? (
//           <div className="flex flex-col items-center gap-2 py-16 text-center">
//             <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
//               <Inbox className="h-7 w-7" />
//             </span>
//             <p className="font-semibold text-slate-800 dark:text-slate-100">{emptyTitle}</p>
//             <p className="text-sm text-slate-500 dark:text-slate-400">{emptyText}</p>
//           </div>
//         ) : (
//           data.items.map((p) => {
//             const revoked = p.status === "REVOKED";
//             const busy = busyId === p.id;
//             return (
//               <article
//                 key={p.id}
//                 className={`rounded-2xl border p-4 transition lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto] lg:items-center lg:gap-6 ${
//                   revoked
//                     ? "border-rose-200 bg-rose-50/50 dark:border-rose-500/30 dark:bg-rose-500/5"
//                     : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
//                 }`}
//               >
//                 {/* who and when */}
//                 <div className="flex items-center gap-3">
//                   <Avatar name={p.user.name} />
//                   <div className="min-w-0">
//                     <p className="truncate font-semibold text-slate-900 dark:text-white">{p.user.name}</p>
//                     <p className="truncate text-sm text-slate-500 dark:text-slate-400">{p.user.email}</p>
//                     <p className="text-xs text-slate-400">{dateTime(p.createdAt)}</p>
//                   </div>
//                 </div>

//                 {/* plan and amount */}
//                 <div className="mt-4 lg:mt-0">
//                   <div className="flex flex-wrap items-center gap-2">
//                     <Badge tone={p.plan === "YEARLY" ? "indigo" : "neutral"}>{PLAN_LABEL[p.plan]}</Badge>
//                     <Badge tone={p.method === "CBE" ? "violet" : "sky"}>{METHOD_LABEL[p.method]}</Badge>
//                   </div>
//                   <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">{birr(p.amount)}</p>
//                   <p className="text-xs text-slate-500 dark:text-slate-400">Access until {dateOnly(p.endsAt)}</p>
//                 </div>

//                 {/* receipt */}
//                 <div className="mt-4 min-w-0 lg:mt-0">
//                   <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Receipt</p>
//                   <code className="mt-1 block truncate rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
//                     {p.reference.split(":")[1] || p.reference}
//                   </code>
//                   <div className="mt-2 flex flex-wrap gap-2">
//                     {p.openUrl ? (
//                       <a href={p.openUrl} target="_blank" rel="noopener noreferrer" className={ghostBtn}>
//                         <ExternalLink className="h-3.5 w-3.5" /> Open receipt
//                       </a>
//                     ) : null}
//                     {p.hasScreenshot ? (
//                       <button onClick={() => setShot(p)} className={ghostBtn}>
//                         <ImageIcon className="h-3.5 w-3.5" /> Screenshot
//                       </button>
//                     ) : (
//                       <span className="inline-flex items-center px-1 text-xs text-slate-400">No screenshot</span>
//                     )}
//                   </div>
//                   {p.note ? (
//                     <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
//                       <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {p.note}
//                     </p>
//                   ) : null}
//                 </div>

//                 {/* status and actions */}
//                 <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 lg:mt-0 lg:items-end lg:border-0 lg:pt-0">
//                   <div className="lg:text-right">
//                     <StatusBadge p={p} />
//                     {revoked && p.revokeReason ? (
//                       <p className="mt-1 max-w-56 text-xs text-slate-500 dark:text-slate-400">{p.revokeReason}</p>
//                     ) : null}
//                   </div>
//                   <div className="flex flex-wrap gap-2 lg:justify-end">
//                     {p.status === "ACTIVE" && !p.reviewedAt ? (
//                       <button
//                         disabled={busy}
//                         onClick={() => markChecked(p)}
//                         className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
//                       >
//                         <Check className="h-3.5 w-3.5" /> Mark checked
//                       </button>
//                     ) : null}
//                     {p.status === "ACTIVE" ? (
//                       <button
//                         disabled={busy}
//                         onClick={() => setBlockTarget({ userId: p.user.id, name: p.user.name, email: p.user.email })}
//                         className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
//                       >
//                         <Ban className="h-3.5 w-3.5" /> Block user
//                       </button>
//                     ) : (
//                       <button disabled={busy} onClick={() => unblock(p)} className={ghostBtn}>
//                         <Undo2 className="h-3.5 w-3.5" /> Unblock
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </article>
//             );
//           })
//         )}
//       </div>

//       <Pager page={page} total={data.total} limit={data.limit} noun="payment" onPage={setPage} />

//       {blockTarget ? (
//         <BlockDialog
//           target={blockTarget}
//           onClose={() => setBlockTarget(null)}
//           onConfirm={async (reason) => {
//             await api.blockUser(blockTarget.userId, reason);
//             await load(true);
//             onChanged();
//           }}
//         />
//       ) : null}

//       {shot ? (
//         <ScreenshotViewer paymentId={shot.id} title={`${shot.user.name} · ${birr(shot.amount)}`} onClose={() => setShot(null)} />
//       ) : null}
//     </section>
//   );
// }
import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Ban, Check, ExternalLink, ImageIcon, Inbox, RefreshCw, Search, Undo2 } from "lucide-react";
import { api } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import Badge from "../components/Badge.jsx";
import BlockDialog from "../components/BlockDialog.jsx";
import Pager from "../components/Pager.jsx";
import ScreenshotViewer from "../components/ScreenshotViewer.jsx";
import { birr, dateOnly, dateTime, METHOD_LABEL, PLAN_LABEL } from "../format.js";
import { ghostBtn, GRAD, searchInput, solidBtn } from "../ui.js";

const FILTERS = [
  ["review", "Needs review"],
  ["checked", "Checked"],
  ["blocked", "Blocked"],
  ["all", "All"],
];

const EMPTY_TEXT = {
  review: ["All caught up", "No payment is waiting for your review."],
  checked: ["Nothing checked yet", "Payments you mark as checked appear here."],
  blocked: ["No blocked payments", "Payments of blocked users appear here."],
  all: ["No payments yet", "They appear here as soon as someone subscribes."],
};

function StatusBadge({ p }) {
  if (p.status === "REVOKED") return <Badge tone="rose" dot>Blocked</Badge>;
  if (p.reviewedAt) return <Badge tone="emerald" dot>Checked</Badge>;
  return <Badge tone="amber" dot pulse>Needs review</Badge>;
}

export default function Payments({ onChanged, pending = 0 }) {
  const [filter, setFilter] = useState("review");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blockTarget, setBlockTarget] = useState(null);
  const [shot, setShot] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // wait a moment after typing before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        setData(await api.payments({ status: filter, q: search, page }));
        setError("");
      } catch (e) {
        setError(e.message || "Could not load payments");
      } finally {
        setLoading(false);
      }
    },
    [filter, search, page]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  // new payments appear by themselves
  useEffect(() => {
    const id = setInterval(() => load(true), 30000);
    return () => clearInterval(id);
  }, [load]);

  async function markChecked(p) {
    setBusyId(p.id);
    try {
      await api.review(p.id);
      await load(true);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function unblock(p) {
    if (!window.confirm(`Unblock ${p.user.name} and restore the subscription?`)) return;
    setBusyId(p.id);
    try {
      await api.unblockUser(p.user.id);
      await load(true);
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  const [emptyTitle, emptyText] = EMPTY_TEXT[filter];

  return (
    <section className="rounded-[2rem] border border-slate-200/70 bg-white/70 p-4 shadow-sm shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/50 sm:p-6">
      {/* filters + search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100/80 p-1.5 dark:bg-white/5">
          {FILTERS.map(([key, label]) => {
            const active = filter === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setFilter(key);
                  setPage(1);
                }}
                style={active ? { backgroundImage: GRAD.brand } : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition duration-200 ${
                  active
                    ? "text-white shadow-md shadow-indigo-500/30"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {label}
                {key === "review" && pending > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-white text-indigo-700" : "bg-amber-500 text-white"
                    }`}
                  >
                    {pending}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-96 lg:flex-none">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or reference" className={searchInput} />
          </div>
          <button onClick={() => load(false)} className={`${ghostBtn} h-[46px] px-4`} aria-label="Refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      {/* list */}
      <div className="mt-6 space-y-4">
        {loading ? (
          [0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />)
        ) : data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <span
              className="float-slow flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl shadow-indigo-500/25"
              style={{ backgroundImage: GRAD.brand }}
            >
              <Inbox className="h-9 w-9" />
            </span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">{emptyTitle}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{emptyText}</p>
          </div>
        ) : (
          data.items.map((p, i) => {
            const revoked = p.status === "REVOKED";
            const busy = busyId === p.id;
            const accent = revoked ? GRAD.rose : p.reviewedAt ? GRAD.emerald : GRAD.amber;
            return (
              <article
                key={p.id}
                style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                className={`fade-up relative overflow-hidden rounded-3xl border p-5 pl-7 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto] lg:items-center lg:gap-6 ${
                  revoked
                    ? "border-rose-200 bg-rose-50/60 hover:shadow-rose-500/10 dark:border-rose-500/30 dark:bg-rose-500/5"
                    : "border-slate-200/70 bg-white/90 shadow-sm hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-slate-900/70"
                }`}
              >
                <span className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundImage: accent }} />

                {/* who and when */}
                <div className="flex items-center gap-3">
                  <Avatar name={p.user.name} />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900 dark:text-white">{p.user.name}</p>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">{p.user.email}</p>
                    <p className="text-xs text-slate-400">{dateTime(p.createdAt)}</p>
                  </div>
                </div>

                {/* plan and amount */}
                <div className="mt-4 lg:mt-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={p.plan === "YEARLY" ? "indigo" : "neutral"}>{PLAN_LABEL[p.plan]}</Badge>
                    <Badge tone={p.method === "CBE" ? "violet" : "sky"}>{METHOD_LABEL[p.method]}</Badge>
                  </div>
                  <p
                    className="mt-2 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent"
                    style={{ backgroundImage: GRAD.brand }}
                  >
                    {birr(p.amount)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Access until {dateOnly(p.endsAt)}</p>
                </div>

                {/* receipt */}
                <div className="mt-4 min-w-0 lg:mt-0">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Receipt</p>
                  <code className="mt-1 block truncate rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-200">
                    {p.reference.split(":")[1] || p.reference}
                  </code>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {p.openUrl ? (
                      <a
                        href={p.openUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:-translate-y-0.5 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Open receipt
                      </a>
                    ) : null}
                    {p.hasScreenshot ? (
                      <button onClick={() => setShot(p)} className={ghostBtn}>
                        <ImageIcon className="h-3.5 w-3.5" /> Screenshot
                      </button>
                    ) : (
                      <span className="inline-flex items-center px-1 text-xs text-slate-400">No screenshot</span>
                    )}
                  </div>
                  {p.note ? (
                    <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {p.note}
                    </p>
                  ) : null}
                </div>

                {/* status and actions */}
                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-white/10 lg:mt-0 lg:items-end lg:border-0 lg:pt-0">
                  <div className="lg:text-right">
                    <StatusBadge p={p} />
                    {revoked && p.revokeReason ? (
                      <p className="mt-1.5 max-w-[14rem] text-xs text-slate-500 dark:text-slate-400">{p.revokeReason}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {p.status === "ACTIVE" && !p.reviewedAt ? (
                      <button
                        disabled={busy}
                        onClick={() => markChecked(p)}
                        style={{ backgroundImage: GRAD.emerald }}
                        className={`${solidBtn} shadow-md shadow-emerald-500/30`}
                      >
                        <Check className="h-3.5 w-3.5" /> Mark checked
                      </button>
                    ) : null}
                    {p.status === "ACTIVE" ? (
                      <button
                        disabled={busy}
                        onClick={() => setBlockTarget({ userId: p.user.id, name: p.user.name, email: p.user.email })}
                        style={{ backgroundImage: GRAD.rose }}
                        className={`${solidBtn} shadow-md shadow-rose-500/30`}
                      >
                        <Ban className="h-3.5 w-3.5" /> Block user
                      </button>
                    ) : (
                      <button disabled={busy} onClick={() => unblock(p)} className={ghostBtn}>
                        <Undo2 className="h-3.5 w-3.5" /> Unblock
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <Pager page={page} total={data.total} limit={data.limit} noun="payment" onPage={setPage} />

      {blockTarget ? (
        <BlockDialog
          target={blockTarget}
          onClose={() => setBlockTarget(null)}
          onConfirm={async (reason) => {
            await api.blockUser(blockTarget.userId, reason);
            await load(true);
            onChanged();
          }}
        />
      ) : null}

      {shot ? (
        <ScreenshotViewer paymentId={shot.id} title={`${shot.user.name} · ${birr(shot.amount)}`} onClose={() => setShot(null)} />
      ) : null}
    </section>
  );
}