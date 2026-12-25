
// import React, { useEffect } from "react";
// import { X } from "lucide-react";

// export default function Modal({ title, onClose, children, wide }) {
//   useEffect(() => {
//     const onKey = (e) => e.key === "Escape" && onClose();
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [onClose]);

//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4"
//       onMouseDown={onClose}
//     >
//       <div
//         role="dialog"
//         aria-modal="true"
//         onMouseDown={(e) => e.stopPropagation()}
//         className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:rounded-3xl ${
//           wide ? "sm:max-w-3xl" : "sm:max-w-md"
//         }`}
//       >
//         <div className="mb-4 flex items-center justify-between gap-4">
//           <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
//           <button
//             onClick={onClose}
//             aria-label="Close"
//             className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         {children}
//       </div>
//     </div>
//   );
// }
import React, { useEffect } from "react";
import { X } from "lucide-react";
import { GRAD } from "../ui.js";

export default function Modal({ title, subtitle, icon: Icon, grad = GRAD.brand, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-md sm:items-center sm:p-4"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
        className={`pop-in max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] border border-white/20 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-slate-900 sm:rounded-[2rem] ${
          wide ? "sm:max-w-3xl" : "sm:max-w-md"
        }`}
      >
        <div className="mb-5 flex items-start gap-4">
          {Icon ? (
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{ backgroundImage: grad }}
            >
              <Icon className="h-6 w-6" />
            </span>
          ) : null}
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h3>
            {subtitle ? <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p> : null}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}