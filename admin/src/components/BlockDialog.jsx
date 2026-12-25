
// import React, { useState } from "react";
// import { Ban } from "lucide-react";
// import Avatar from "./Avatar.jsx";
// import Modal from "./Modal.jsx";

// const PRESETS = [
//   "Payment not received",
//   "Fake or edited receipt",
//   "Wrong amount paid",
//   "Receipt already used by someone else",
// ];

// // `target` = { userId, name, email }
// export default function BlockDialog({ target, onClose, onConfirm }) {
//   const [choice, setChoice] = useState(PRESETS[0]);
//   const [custom, setCustom] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");

//   const reason = choice === "__custom" ? custom.trim() : choice;

//   async function submit() {
//     if (reason.length < 3) return setError("Write a short reason (at least 3 characters).");
//     setBusy(true);
//     setError("");
//     try {
//       await onConfirm(reason);
//       onClose();
//     } catch (e) {
//       setError(e.message || "Could not block this user.");
//       setBusy(false);
//     }
//   }

//   return (
//     <Modal title="Block user" onClose={onClose}>
//       <div className="mb-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
//         <Avatar name={target.name} />
//         <div className="min-w-0">
//           <p className="truncate font-semibold text-slate-900 dark:text-white">{target.name}</p>
//           <p className="truncate text-sm text-slate-500 dark:text-slate-400">{target.email}</p>
//         </div>
//       </div>

//       <p className="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
//         The user loses subscription access. Their app shows the reason below and opens the subscription screen again.
//       </p>

//       <div className="space-y-2">
//         {[...PRESETS, "__custom"].map((p) => {
//           const active = choice === p;
//           return (
//             <label
//               key={p}
//               className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-sm font-medium transition ${
//                 active
//                   ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
//                   : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
//               }`}
//             >
//               <input
//                 type="radio"
//                 name="reason"
//                 checked={active}
//                 onChange={() => setChoice(p)}
//                 className="h-4 w-4 accent-rose-600"
//               />
//               {p === "__custom" ? "Other reason…" : p}
//             </label>
//           );
//         })}
//       </div>

//       {choice === "__custom" ? (
//         <textarea
//           rows={3}
//           maxLength={200}
//           placeholder="Write the reason the user will see"
//           value={custom}
//           onChange={(e) => setCustom(e.target.value)}
//           className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
//         />
//       ) : null}

//       {error ? <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p> : null}

//       <div className="mt-6 flex justify-end gap-3">
//         <button
//           onClick={onClose}
//           disabled={busy}
//           className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
//         >
//           Cancel
//         </button>
//         <button
//           onClick={submit}
//           disabled={busy}
//           className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
//         >
//           <Ban className="h-4 w-4" />
//           {busy ? "Blocking…" : "Block user"}
//         </button>
//       </div>
//     </Modal>
//   );
// }
import React, { useState } from "react";
import { Ban, Check } from "lucide-react";
import Avatar from "./Avatar.jsx";
import Modal from "./Modal.jsx";
import { GRAD } from "../ui.js";

const PRESETS = [
  "Payment not received",
  "Fake or edited receipt",
  "Wrong amount paid",
  "Receipt already used by someone else",
];

// `target` = { userId, name, email }
export default function BlockDialog({ target, onClose, onConfirm }) {
  const [choice, setChoice] = useState(PRESETS[0]);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const reason = choice === "__custom" ? custom.trim() : choice;

  async function submit() {
    if (reason.length < 3) return setError("Write a short reason (at least 3 characters).");
    setBusy(true);
    setError("");
    try {
      await onConfirm(reason);
      onClose();
    } catch (e) {
      setError(e.message || "Could not block this user.");
      setBusy(false);
    }
  }

  return (
    <Modal
      title="Block user"
      subtitle="The user sees the reason in their app."
      icon={Ban}
      grad={GRAD.rose}
      onClose={onClose}
    >
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-white/5">
        <Avatar name={target.name} />
        <div className="min-w-0">
          <p className="truncate font-bold text-slate-900 dark:text-white">{target.name}</p>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">{target.email}</p>
        </div>
      </div>

      <div className="space-y-2">
        {[...PRESETS, "__custom"].map((p) => {
          const active = choice === p;
          return (
            <label
              key={p}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                active
                  ? "border-rose-400 bg-rose-50 text-rose-700 shadow-sm dark:border-rose-500/50 dark:bg-rose-500/10 dark:text-rose-300"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
              }`}
            >
              <input type="radio" name="reason" checked={active} onChange={() => setChoice(p)} className="sr-only" />
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  active ? "border-rose-500 bg-rose-500 text-white" : "border-slate-300 dark:border-slate-600"
                }`}
              >
                {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </span>
              {p === "__custom" ? "Other reason…" : p}
            </label>
          );
        })}
      </div>

      {choice === "__custom" ? (
        <textarea
          rows={3}
          maxLength={200}
          placeholder="Write the reason the user will see"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:outline-none focus:ring-4 focus:ring-rose-500/15 dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
      ) : null}

      {error ? <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p> : null}

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          disabled={busy}
          className="rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
        >
          Cancel
        </button>
        <button
          onClick={submit}
          disabled={busy}
          style={{ backgroundImage: GRAD.rose }}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/30 transition hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
        >
          <Ban className="h-4 w-4" />
          {busy ? "Blocking…" : "Block user"}
        </button>
      </div>
    </Modal>
  );
}