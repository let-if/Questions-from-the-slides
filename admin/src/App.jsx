
// import React, { useCallback, useEffect, useState } from "react";
// import { CreditCard, LogOut, Users as UsersIcon } from "lucide-react";
// import { api, clearSession, getSession } from "./api.js";
// import Avatar from "./components/Avatar.jsx";
// import Stats from "./components/Stats.jsx";
// import Login from "./pages/Login.jsx";
// import Payments from "./pages/Payments.jsx";
// import Users from "./pages/Users.jsx";

// const NAV = [
//   { key: "payments", label: "Payments", hint: "Review subscription payments and block fake ones.", icon: CreditCard },
//   { key: "users", label: "Users", hint: "See every account and manage blocks.", icon: UsersIcon },
// ];

// function Brand() {
//   return (
//     <div className="flex items-center gap-3">
//       <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-sm">
//         ?
//       </span>
//       <div className="leading-tight">
//         <p className="text-sm font-bold text-slate-900 dark:text-white">Questions from the Slides</p>
//         <p className="text-xs text-slate-500 dark:text-slate-400">Admin panel</p>
//       </div>
//     </div>
//   );
// }

// export default function App() {
//   const [admin, setAdmin] = useState(null);
//   const [checking, setChecking] = useState(!!getSession());
//   const [tab, setTab] = useState("payments");
//   const [stats, setStats] = useState(null);
//   const [statsTick, setStatsTick] = useState(0);

//   const refreshStats = useCallback(() => setStatsTick((t) => t + 1), []);

//   // a saved session: confirm it still belongs to an admin
//   useEffect(() => {
//     if (!getSession()) return;
//     api
//       .me()
//       .then(setAdmin)
//       .catch(() => clearSession())
//       .finally(() => setChecking(false));
//   }, []);

//   useEffect(() => {
//     const out = () => setAdmin(null);
//     window.addEventListener("admin-logout", out);
//     return () => window.removeEventListener("admin-logout", out);
//   }, []);

//   // the numbers at the top refresh every 30 seconds and after every action
//   useEffect(() => {
//     if (!admin) return;
//     let live = true;
//     const load = () =>
//       api
//         .stats()
//         .then((s) => live && setStats(s))
//         .catch(() => {});
//     load();
//     const id = setInterval(load, 30000);
//     return () => {
//       live = false;
//       clearInterval(id);
//     };
//   }, [admin, statsTick]);

//   if (checking) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 dark:bg-slate-950">
//         Loading…
//       </div>
//     );
//   }
//   if (!admin) return <Login onLogin={setAdmin} />;

//   const logout = () => {
//     api.logout();
//     setAdmin(null);
//   };

//   const current = NAV.find((n) => n.key === tab) ?? NAV[0];
//   const pending = stats?.pendingReview ?? 0;

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
//       {/* sidebar (large screens) */}
//       <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:flex">
//         <Brand />

//         <nav className="mt-8 flex-1 space-y-1">
//           {NAV.map(({ key, label, icon: Icon }) => {
//             const active = tab === key;
//             return (
//               <button
//                 key={key}
//                 onClick={() => setTab(key)}
//                 className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
//                   active
//                     ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
//                     : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
//                 }`}
//               >
//                 <Icon className="h-5 w-5" />
//                 {label}
//                 {key === "payments" && pending > 0 ? (
//                   <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">{pending}</span>
//                 ) : null}
//               </button>
//             );
//           })}
//         </nav>

//         <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
//           <div className="flex items-center gap-3">
//             <Avatar name={admin.name || admin.email} />
//             <div className="min-w-0">
//               <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{admin.name || "Admin"}</p>
//               <p className="truncate text-xs text-slate-500 dark:text-slate-400">{admin.email}</p>
//             </div>
//           </div>
//           <button
//             onClick={logout}
//             className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//           >
//             <LogOut className="h-4 w-4" /> Sign out
//           </button>
//         </div>
//       </aside>

//       <div className="lg:pl-64">
//         {/* top bar (small screens) */}
//         <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85 lg:hidden">
//           <div className="flex items-center justify-between">
//             <Brand />
//             <button
//               onClick={logout}
//               aria-label="Sign out"
//               className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
//             >
//               <LogOut className="h-5 w-5" />
//             </button>
//           </div>
//           <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
//             {NAV.map(({ key, label }) => (
//               <button
//                 key={key}
//                 onClick={() => setTab(key)}
//                 className={`rounded-lg py-2 text-sm font-semibold transition ${
//                   tab === key
//                     ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
//                     : "text-slate-500 dark:text-slate-400"
//                 }`}
//               >
//                 {label}
//                 {key === "payments" && pending > 0 ? (
//                   <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{pending}</span>
//                 ) : null}
//               </button>
//             ))}
//           </div>
//         </header>

//         <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
//           <div className="mb-6">
//             <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{current.label}</h1>
//             <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{current.hint}</p>
//           </div>

//           <Stats stats={stats} />

//           <div className="mt-6">
//             {tab === "payments" ? <Payments onChanged={refreshStats} pending={pending} /> : <Users onChanged={refreshStats} />}
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }
import React, { useCallback, useEffect, useState } from "react";
import { CreditCard, LogOut, Users as UsersIcon } from "lucide-react";
import { api, clearSession, getSession } from "./api.js";
import Avatar from "./components/Avatar.jsx";
import Hero from "./components/Hero.jsx";
import Stats from "./components/Stats.jsx";
import Login from "./pages/Login.jsx";
import Payments from "./pages/Payments.jsx";
import Users from "./pages/Users.jsx";
import { GRAD } from "./ui.js";

const NAV = [
  { key: "payments", label: "Payments", hint: "Review subscription payments and block fake ones.", icon: CreditCard },
  { key: "users", label: "Users", hint: "See every account and manage blocks.", icon: UsersIcon },
];

// animations used across the panel
function GlobalStyles() {
  return (
    <style>{`
      @keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
      @keyframes pop-in { from { opacity: 0; transform: scale(.96) translateY(8px); } to { opacity: 1; transform: none; } }
      @keyframes float-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
      @keyframes shine { 0% { transform: translateX(-130%) skewX(-20deg); } 100% { transform: translateX(330%) skewX(-20deg); } }
      .fade-up { animation: fade-up .55s cubic-bezier(.22, 1, .36, 1) both; }
      .pop-in { animation: pop-in .28s cubic-bezier(.22, 1, .36, 1) both; }
      .float-slow { animation: float-slow 6s ease-in-out infinite; }
      .shine::after {
        content: ""; position: absolute; inset: 0; width: 30%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent);
        animation: shine 4.5s ease-in-out infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        .fade-up, .pop-in, .float-slow, .shine::after { animation: none; }
      }
    `}</style>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-2xl text-xl font-black text-white shadow-lg shadow-indigo-500/40"
        style={{ backgroundImage: GRAD.brand }}
      >
        ?
      </span>
      <div className="leading-tight">
        <p className="text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-white">Questions from the Slides</p>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Admin panel</p>
      </div>
    </div>
  );
}

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(!!getSession());
  const [tab, setTab] = useState("payments");
  const [stats, setStats] = useState(null);
  const [statsTick, setStatsTick] = useState(0);

  const refreshStats = useCallback(() => setStatsTick((t) => t + 1), []);

  // a saved session: confirm it still belongs to an admin
  useEffect(() => {
    if (!getSession()) return;
    api
      .me()
      .then(setAdmin)
      .catch(() => clearSession())
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    const out = () => setAdmin(null);
    window.addEventListener("admin-logout", out);
    return () => window.removeEventListener("admin-logout", out);
  }, []);

  // the numbers at the top refresh every 30 seconds and after every action
  useEffect(() => {
    if (!admin) return;
    let live = true;
    const load = () =>
      api
        .stats()
        .then((s) => live && setStats(s))
        .catch(() => {});
    load();
    const id = setInterval(load, 30000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [admin, statsTick]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }
  if (!admin) return <Login onLogin={setAdmin} />;

  const logout = () => {
    api.logout();
    setAdmin(null);
  };

  const current = NAV.find((n) => n.key === tab) ?? NAV[0];
  const pending = stats?.pendingReview ?? 0;

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <GlobalStyles />

      {/* soft colored glows in the background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-600/20" />
        <div className="absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-600/15" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-600/15" />
      </div>

      {/* floating sidebar (large screens) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-80 p-4 lg:block">
        <div className="flex h-full flex-col rounded-3xl border border-slate-200/70 bg-white/75 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60">
          <Brand />

          <p className="mb-2 mt-9 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">Menu</p>
          <nav className="flex-1 space-y-1.5">
            {NAV.map(({ key, label, icon: Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  style={active ? { backgroundImage: GRAD.brand } : undefined}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition duration-200 ${
                    active
                      ? "text-white shadow-lg shadow-indigo-500/30"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                  {key === "payments" && pending > 0 ? (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-xs font-extrabold ${
                        active ? "bg-white text-indigo-700" : "bg-amber-500 text-white"
                      }`}
                    >
                      {pending}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live · refreshes every 30 seconds
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-3.5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-3">
              <Avatar name={admin.name || admin.email} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{admin.name || "Admin"}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{admin.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="relative z-10 lg:pl-80">
        {/* top bar (small screens) */}
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80 lg:hidden">
          <div className="flex items-center justify-between">
            <Brand />
            <button
              onClick={logout}
              aria-label="Sign out"
              className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-white/5">
            {NAV.map(({ key, label }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  style={active ? { backgroundImage: GRAD.brand } : undefined}
                  className={`rounded-xl py-2.5 text-sm font-bold transition ${
                    active ? "text-white shadow-md shadow-indigo-500/30" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {label}
                  {key === "payments" && pending > 0 ? (
                    <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">{pending}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Hero name={admin.name} pending={pending} onReview={() => setTab("payments")} />

          <Stats stats={stats} />

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{current.label}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{current.hint}</p>
          </div>

          {tab === "payments" ? <Payments onChanged={refreshStats} pending={pending} /> : <Users onChanged={refreshStats} />}
        </main>
      </div>
    </div>
  );
}