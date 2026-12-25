
// import React, { useEffect, useState } from "react";
// import { ExternalLink } from "lucide-react";
// import { api } from "../api.js";
// import Modal from "./Modal.jsx";

// export default function ScreenshotViewer({ paymentId, title, onClose }) {
//   const [url, setUrl] = useState(null);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let objectUrl;
//     let cancelled = false;
//     api
//       .screenshot(paymentId)
//       .then((blob) => {
//         if (cancelled) return;
//         objectUrl = URL.createObjectURL(blob);
//         setUrl(objectUrl);
//       })
//       .catch((e) => !cancelled && setError(e.message || "Could not load the screenshot"));
//     return () => {
//       cancelled = true;
//       if (objectUrl) URL.revokeObjectURL(objectUrl);
//     };
//   }, [paymentId]);

//   return (
//     <Modal title={title || "Payment screenshot"} onClose={onClose} wide>
//       {error ? <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p> : null}
//       {!url && !error ? <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" /> : null}
//       {url ? (
//         <>
//           <div className="rounded-2xl bg-slate-100 p-2 dark:bg-slate-800">
//             <img src={url} alt="Payment screenshot" className="mx-auto max-h-[70vh] rounded-xl object-contain" />
//           </div>
//           <a
//             href={url}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
//           >
//             Open full size <ExternalLink className="h-4 w-4" />
//           </a>
//         </>
//       ) : null}
//     </Modal>
//   );
// }
import React, { useEffect, useState } from "react";
import { ExternalLink, ImageIcon } from "lucide-react";
import { api } from "../api.js";
import Modal from "./Modal.jsx";
import { GRAD } from "../ui.js";

export default function ScreenshotViewer({ paymentId, title, onClose }) {
  const [url, setUrl] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let objectUrl;
    let cancelled = false;
    api
      .screenshot(paymentId)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((e) => !cancelled && setError(e.message || "Could not load the screenshot"));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [paymentId]);

  return (
    <Modal
      title={title || "Payment screenshot"}
      subtitle="Compare it with the receipt before you decide."
      icon={ImageIcon}
      grad={GRAD.sky}
      onClose={onClose}
      wide
    >
      {error ? <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p> : null}
      {!url && !error ? <div className="h-80 animate-pulse rounded-3xl bg-slate-100 dark:bg-white/5" /> : null}
      {url ? (
        <>
          <div className="rounded-3xl bg-slate-100 p-3 dark:bg-white/5">
            <img src={url} alt="Payment screenshot" className="mx-auto max-h-[68vh] rounded-2xl object-contain shadow-xl" />
          </div>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
          >
            Open full size <ExternalLink className="h-4 w-4" />
          </a>
        </>
      ) : null}
    </Modal>
  );
}