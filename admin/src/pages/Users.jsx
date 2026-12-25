
// import React, { useCallback, useEffect, useState } from "react";
// import { Ban, Inbox, RefreshCw, Search, Undo2 } from "lucide-react";
// import { api } from "../api.js";
// import Avatar from "../components/Avatar.jsx";
// import Badge from "../components/Badge.jsx";
// import BlockDialog from "../components/BlockDialog.jsx";
// import Pager from "../components/Pager.jsx";
// import { dateOnly, PLAN_LABEL } from "../format.js";

// const ghostBtn =
//   "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

// function UserStatus({ u }) {
//   if (u.isAdmin) return <Badge tone="indigo">Admin</Badge>;
//   if (u.blockedAt) return <Badge tone="rose" dot>Blocked</Badge>;
//   if (u.isPro) {
//     return (
//       <Badge tone="emerald" dot>
//         {PLAN_LABEL[u.proPlan] || "Pro"} · until {dateOnly(u.proUntil)}
//       </Badge>
//     );
//   }
//   return <Badge>Free</Badge>;
// }

// export default function Users({ onChanged }) {
//   const [q, setQ] = useState("");
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [data, setData] = useState({ items: [], total: 0, limit: 20 });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [blockTarget, setBlockTarget] = useState(null);
//   const [busyId, setBusyId] = useState(null);

//   useEffect(() => {
//     const t = setTimeout(() => {
//       setSearch(q.trim());
//       setPage(1);
//     }, 350);
//     return () => clearTimeout(t);
//   }, [q]);

//   const load = useCallback(async () => {
//     setLoading(true);
//     try {
//       setData(await api.users({ q: search, page }));
//       setError("");
//     } catch (e) {
//       setError(e.message || "Could not load users");
//     } finally {
//       setLoading(false);
//     }
//   }, [search, page]);

//   useEffect(() => {
//     load();
//   }, [load]);

//   async function unblock(u) {
//     if (!window.confirm(`Unblock ${u.name}?`)) return;
//     setBusyId(u.id);
//     try {
//       await api.unblockUser(u.id);
//       await load();
//       onChanged();
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setBusyId(null);
//     }
//   }

//   return (
//     <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
//       {/* search */}
//       <div className="flex items-center gap-2">
//         <div className="relative flex-1 sm:max-w-md">
//           <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//           <input
//             value={q}
//             onChange={(e) => setQ(e.target.value)}
//             placeholder="Search name or email"
//             className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
//           />
//         </div>
//         <button onClick={load} className={`${ghostBtn} h-10 px-3.5`} aria-label="Refresh">
//           <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
//           <span className="hidden sm:inline">Refresh</span>
//         </button>
//       </div>

//       {error ? (
//         <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
//           {error}
//         </p>
//       ) : null}

//       {/* list */}
//       <div className="mt-5 space-y-3">
//         {loading ? (
//           [0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />)
//         ) : data.items.length === 0 ? (
//           <div className="flex flex-col items-center gap-2 py-16 text-center">
//             <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
//               <Inbox className="h-7 w-7" />
//             </span>
//             <p className="font-semibold text-slate-800 dark:text-slate-100">No users found</p>
//             <p className="text-sm text-slate-500 dark:text-slate-400">Try a different name or email.</p>
//           </div>
//         ) : (
//           data.items.map((u) => (
//             <article
//               key={u.id}
//               className={`flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
//                 u.blockedAt
//                   ? "border-rose-200 bg-rose-50/50 dark:border-rose-500/30 dark:bg-rose-500/5"
//                   : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
//               }`}
//             >
//               <div className="flex min-w-0 flex-1 items-center gap-3">
//                 <Avatar name={u.name} />
//                 <div className="min-w-0">
//                   <p className="truncate font-semibold text-slate-900 dark:text-white">{u.name}</p>
//                   <p className="truncate text-sm text-slate-500 dark:text-slate-400">{u.email}</p>
//                 </div>
//               </div>

//               <div className="flex gap-6 text-sm sm:w-56 sm:shrink-0">
//                 <div>
//                   <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Joined</p>
//                   <p className="font-medium text-slate-700 dark:text-slate-200">{dateOnly(u.createdAt)}</p>
//                 </div>
//                 <div>
//                   <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Uploads</p>
//                   <p className="font-medium text-slate-700 dark:text-slate-200">{u.uploads}</p>
//                 </div>
//               </div>

//               <div className="sm:w-60 sm:shrink-0">
//                 <UserStatus u={u} />
//                 {u.blockedAt && u.blockReason ? (
//                   <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{u.blockReason}</p>
//                 ) : null}
//               </div>

//               <div className="flex sm:w-32 sm:shrink-0 sm:justify-end">
//                 {u.isAdmin ? (
//                   <span className="text-xs text-slate-400">—</span>
//                 ) : u.blockedAt ? (
//                   <button disabled={busyId === u.id} onClick={() => unblock(u)} className={ghostBtn}>
//                     <Undo2 className="h-3.5 w-3.5" /> Unblock
//                   </button>
//                 ) : (
//                   <button
//                     onClick={() => setBlockTarget({ userId: u.id, name: u.name, email: u.email })}
//                     className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
//                   >
//                     <Ban className="h-3.5 w-3.5" /> Block user
//                   </button>
//                 )}
//               </div>
//             </article>
//           ))
//         )}
//       </div>

//       <Pager page={page} total={data.total} limit={data.limit} noun="user" onPage={setPage} />

//       {blockTarget ? (
//         <BlockDialog
//           target={blockTarget}
//           onClose={() => setBlockTarget(null)}
//           onConfirm={async (reason) => {
//             await api.blockUser(blockTarget.userId, reason);
//             await load();
//             onChanged();
//           }}
//         />
//       ) : null}
//     </section>
//   );
// }
import React, { useCallback, useEffect, useState } from "react";
import { Ban, Inbox, RefreshCw, Search, Undo2 } from "lucide-react";
import { api } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import Badge from "../components/Badge.jsx";
import BlockDialog from "../components/BlockDialog.jsx";
import Pager from "../components/Pager.jsx";
import { dateOnly, PLAN_LABEL } from "../format.js";
import { ghostBtn, GRAD, searchInput, solidBtn } from "../ui.js";

function UserStatus({ u }) {
  if (u.isAdmin) return <Badge tone="indigo">Admin</Badge>;
  if (u.blockedAt) return <Badge tone="rose" dot>Blocked</Badge>;
  if (u.isPro) {
    return (
      <Badge tone="emerald" dot>
        {PLAN_LABEL[u.proPlan] || "Pro"} · until {dateOnly(u.proUntil)}
      </Badge>
    );
  }
  return <Badge>Free</Badge>;
}

export default function Users({ onChanged }) {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [blockTarget, setBlockTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.users({ q: search, page }));
      setError("");
    } catch (e) {
      setError(e.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function unblock(u) {
    if (!window.confirm(`Unblock ${u.name}?`)) return;
    setBusyId(u.id);
    try {
      await api.unblockUser(u.id);
      await load();
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-[2rem] border border-slate-200/70 bg-white/70 p-4 shadow-sm shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/50 sm:p-6">
      {/* search */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className={searchInput} />
        </div>
        <button onClick={load} className={`${ghostBtn} h-[46px] px-4`} aria-label="Refresh">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      {/* list */}
      <div className="mt-6 space-y-4">
        {loading ? (
          [0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" />)
        ) : data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <span
              className="float-slow flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl shadow-indigo-500/25"
              style={{ backgroundImage: GRAD.brand }}
            >
              <Inbox className="h-9 w-9" />
            </span>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">No users found</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Try a different name or email.</p>
          </div>
        ) : (
          data.items.map((u, i) => (
            <article
              key={u.id}
              style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
              className={`fade-up relative flex flex-col gap-4 overflow-hidden rounded-3xl border p-5 pl-7 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:flex-row sm:items-center ${
                u.blockedAt
                  ? "border-rose-200 bg-rose-50/60 hover:shadow-rose-500/10 dark:border-rose-500/30 dark:bg-rose-500/5"
                  : "border-slate-200/70 bg-white/90 shadow-sm hover:shadow-indigo-500/10 dark:border-white/10 dark:bg-slate-900/70"
              }`}
            >
              <span
                className="absolute inset-y-0 left-0 w-1.5"
                style={{ backgroundImage: u.blockedAt ? GRAD.rose : u.isPro || u.isAdmin ? GRAD.emerald : GRAD.indigo }}
              />

              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={u.name} />
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900 dark:text-white">{u.name}</p>
                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">{u.email}</p>
                </div>
              </div>

              <div className="flex gap-8 text-sm sm:w-56 sm:shrink-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Joined</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{dateOnly(u.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Uploads</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{u.uploads}</p>
                </div>
              </div>

              <div className="sm:w-60 sm:shrink-0">
                <UserStatus u={u} />
                {u.blockedAt && u.blockReason ? (
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{u.blockReason}</p>
                ) : null}
              </div>

              <div className="flex sm:w-32 sm:shrink-0 sm:justify-end">
                {u.isAdmin ? (
                  <span className="text-xs text-slate-400">—</span>
                ) : u.blockedAt ? (
                  <button disabled={busyId === u.id} onClick={() => unblock(u)} className={ghostBtn}>
                    <Undo2 className="h-3.5 w-3.5" /> Unblock
                  </button>
                ) : (
                  <button
                    onClick={() => setBlockTarget({ userId: u.id, name: u.name, email: u.email })}
                    style={{ backgroundImage: GRAD.rose }}
                    className={`${solidBtn} shadow-md shadow-rose-500/30`}
                  >
                    <Ban className="h-3.5 w-3.5" /> Block user
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <Pager page={page} total={data.total} limit={data.limit} noun="user" onPage={setPage} />

      {blockTarget ? (
        <BlockDialog
          target={blockTarget}
          onClose={() => setBlockTarget(null)}
          onConfirm={async (reason) => {
            await api.blockUser(blockTarget.userId, reason);
            await load();
            onChanged();
          }}
        />
      ) : null}
    </section>
  );
}