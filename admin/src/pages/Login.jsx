
// import React, { useState, useEffect } from "react";
// import { api } from "../api.js";

// const THINGS = ["</>", "{ }", "⚛ React", "git push", "npm", "API", "SQL", ">_"];

// const CSS = `
// @keyframes float { 50% { transform: translateY(-16px) rotateX(18deg) rotateY(-22deg); } }
// @keyframes orbit { from { transform: rotateX(72deg) rotate(0); } to { transform: rotateX(72deg) rotate(360deg); } }
// @keyframes welcome { 0% { opacity: 0; transform: translateZ(-900px) rotateX(70deg); }
//   30%, 75% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateZ(500px); } }
// @media (prefers-reduced-motion: reduce) { .lg * { animation-duration: 0.01s !important; transition: none !important; } }
// `;

// function Field({ label, ...props }) {
//   return (
//     <label className="relative block">
//       <input {...props} placeholder=" " required
//         className="peer box-border w-full rounded-md border border-solid border-slate-400 bg-white px-3.5 py-3.5 text-base text-slate-900 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600" />
//       <span className="pointer-events-none absolute left-3 top-0 -translate-y-1/2 bg-white px-1 text-xs text-blue-600 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-500 peer-focus:top-0 peer-focus:text-xs peer-focus:text-blue-600">
//         {label}
//       </span>
//     </label>
//   );
// }

// export default function Login({ onLogin }) {
//   const [step, setStep] = useState(0); // 0 button, 1 welcome, 2 desktop
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [show, setShow] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (step !== 1) return;
//     const t = setTimeout(() => setStep(2), 2200);
//     return () => clearTimeout(t);
//   }, [step]);

//   async function submit(e) {
//     e.preventDefault();
//     setBusy(true);
//     setError("");
//     try {
//       onLogin(await api.login(email.trim().toLowerCase(), password));
//     } catch (err) {
//       setError(err.message || "Could not sign in");
//       setBusy(false);
//     }
//   }

//   return (
//     <div className="lg fixed inset-0 overflow-auto bg-[radial-gradient(ellipse_at_50%_45%,#2a2f7a,#0a0c26_55%,#03040c)] font-sans text-white [perspective:1200px]">
//       <style>{CSS}</style>

//       {/* developer objects: a ring around the button, then they fly to the four corners */}
//       <div className="pointer-events-none fixed inset-0" aria-hidden="true">
//         {THINGS.map((thing, i) => {
//           const a = ((i * 45 + 22.5) * Math.PI) / 180;
//           const c = Math.cos(a), s = Math.sin(a);
//           const far = Math.abs(c) > Math.abs(s);
//           const x = step === 0 ? `calc(${c} * min(40vw, 330px))` : `${Math.sign(c) * (far ? 43 : 30)}vw`;
//           const y = step === 0 ? `calc(${s} * min(34vh, 250px))` : `${Math.sign(s) * (far ? 32 : 44)}vh`;
//           return (
//             <div key={thing} className="absolute left-1/2 top-1/2 transition-all duration-[1400ms] ease-[cubic-bezier(.2,.9,.2,1)]"
//               style={{ transform: `translate(${x}, ${y}) translate(-50%, -50%) rotate(${step ? c * 360 : 0}deg)`, opacity: step === 2 ? 0.45 : 1 }}>
//               <div className="whitespace-nowrap rounded-2xl border border-solid border-cyan-300/50 bg-gradient-to-br from-indigo-500/80 to-slate-900 px-4 py-3 font-mono text-sm font-bold text-cyan-200 shadow-[6px_8px_0_#1e1b4b,0_0_35px_rgb(34_211_238/0.5)] sm:text-lg"
//                 style={{ animation: `float ${4 + (i % 3)}s ease-in-out ${-i}s infinite` }}>
//                 {thing}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       <div className="relative box-border flex min-h-full items-center justify-center px-4 py-8 [perspective:1200px]">
//         {step === 0 && (
//           <div className="relative flex h-72 w-72 items-center justify-center">
//             {[0, 1, 2].map((i) => (
//               <span key={i} aria-hidden="true" className="absolute rounded-full border-2 border-dashed border-violet-300/60"
//                 style={{ inset: i * 24 - 24, animation: `orbit ${9 + i * 4}s linear infinite ${i % 2 ? "reverse" : ""}` }} />
//             ))}
//             <button type="button" onClick={() => setStep(1)}
//               className="relative h-40 w-40 cursor-pointer rounded-full border-0 bg-gradient-to-br from-cyan-200 via-blue-400 to-violet-500 text-xl font-black text-slate-950 shadow-[0_12px_0_#312e81,0_0_80px_rgb(129_140_248/0.9),inset_0_6px_16px_rgb(255_255_255/0.8)] transition hover:scale-105 active:translate-y-2">
//               Developer<br />login
//             </button>
//           </div>
//         )}

//         {step === 1 && (
//           <div className="text-center" style={{ animation: "welcome 2.2s ease both" }}>
//             <p className="m-0 text-2xl text-cyan-200">Welcome</p>
//             <h1 className="m-0 text-8xl font-black [text-shadow:0_2px_#a5b4fc,0_5px_#6366f1,0_9px_#312e81,0_25px_40px_#000] sm:text-9xl">Letif</h1>
//           </div>
//         )}

//         {step === 2 && (
//           <div className="w-full max-w-3xl transition-all duration-1000 starting:scale-50 starting:opacity-0 starting:[transform:rotateY(40deg)]">
//             {/* slim monitor */}
//             <div className="box-border rounded-2xl border-[6px] border-solid border-slate-900 bg-slate-100 shadow-[0_0_0_1px_#94a3b8,0_40px_100px_rgb(0_0_0/0.7),0_0_90px_rgb(99_102_241/0.5)]">
//               <div className="flex min-h-[440px] items-center justify-center p-4">
//                 <form onSubmit={submit} className="box-border flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-slate-900 shadow-lg sm:p-8">
//                   <div className="text-center">
//                     <h1 className="m-0 text-4xl font-black text-blue-600">Letif</h1>
//                     <h2 className="mb-0 mt-2 text-2xl font-normal">Sign in</h2>
//                     <p className="m-0 text-sm text-slate-500">to continue to the admin panel</p>
//                   </div>
//                   <Field label="Email" type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
//                   <Field label="Password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
//                   <label className="flex items-center gap-2 text-sm text-slate-600">
//                     <input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password
//                   </label>
//                   {error && <p role="alert" className="m-0 text-sm text-red-600">{error}</p>}
//                   <div className="flex items-center justify-between">
//                     <button type="button" onClick={() => setStep(0)} className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-blue-600">Back</button>
//                     <button type="submit" disabled={busy} className="cursor-pointer rounded-full border-0 bg-blue-600 px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
//                       {busy ? "Signing in…" : "Sign in"}
//                     </button>
//                   </div>
//                 </form>
//               </div>
//             </div>
//             {/* slim stand */}
//             <div aria-hidden="true" className="mx-auto h-16 w-24 bg-gradient-to-b from-slate-500 to-slate-300 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
//             <div aria-hidden="true" className="mx-auto h-2.5 w-56 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 shadow-[0_18px_30px_rgb(0_0_0/0.8)]" />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
import React, { useState, useEffect } from "react";
import { api } from "../api.js";

const THINGS = ["</>", "{ }", "⚛ React", "git push", "npm", "API", "SQL", ">_"];

const CSS = `
@keyframes float { 50% { transform: translateY(-16px) rotateX(18deg) rotateY(-22deg); } }
@keyframes orbit { from { transform: rotateX(72deg) rotate(0); } to { transform: rotateX(72deg) rotate(360deg); } }
@keyframes welcome { 0% { opacity: 0; transform: translateZ(-900px) rotateX(70deg); }
  30%, 75% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateZ(500px); } }
@media (prefers-reduced-motion: reduce) { .lg * { animation-duration: 0.01s !important; transition: none !important; } }
`;

function Field({ label, ...props }) {
  return (
    <label className="relative block">
      <input {...props} placeholder=" " required
        className="peer box-border w-full rounded-md border border-solid border-slate-400 bg-white px-3.5 py-3.5 text-base text-slate-900 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600" />
      <span className="pointer-events-none absolute left-3 top-0 -translate-y-1/2 bg-white px-1 text-xs text-blue-600 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-500 peer-focus:top-0 peer-focus:text-xs peer-focus:text-blue-600">
        {label}
      </span>
    </label>
  );
}

export default function Login({ onLogin }) {
  const [step, setStep] = useState(0); // 0 button, 1 welcome, 2 desktop
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (step !== 1) return;
    const t = setTimeout(() => setStep(2), 2200);
    return () => clearTimeout(t);
  }, [step]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onLogin(await api.login(email.trim().toLowerCase(), password));
    } catch (err) {
      setError(err.message || "Could not sign in");
      setBusy(false);
    }
  }

  return (
    <div className="lg fixed inset-0 overflow-auto bg-[radial-gradient(ellipse_at_50%_45%,#2a2f7a,#0a0c26_55%,#03040c)] font-sans text-white [perspective:1200px]">
      <style>{CSS}</style>

      {/* developer objects: a ring around the button, then they fly to the four corners */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        {THINGS.map((thing, i) => {
          const a = ((i * 45 + 22.5) * Math.PI) / 180;
          const c = Math.cos(a), s = Math.sin(a);
          const far = Math.abs(c) > Math.abs(s);
          const x = step !== 1 && step !== 2 ? `calc(${c} * min(40vw, 330px))` : `${Math.sign(c) * (far ? 43 : 30)}vw`;
          const y = step !== 1 && step !== 2 ? `calc(${s} * min(34vh, 250px))` : `${Math.sign(s) * (far ? 32 : 44)}vh`;
          return (
            <div key={thing} className="absolute left-1/2 top-1/2 transition-all duration-[1400ms] ease-[cubic-bezier(.2,.9,.2,1)]"
              style={{ transform: `translate(${x}, ${y}) translate(-50%, -50%) rotate(${step ? c * 360 : 0}deg)`, opacity: step === 2 ? 0.45 : 1 }}>
              <div className="whitespace-nowrap rounded-2xl border border-solid border-cyan-300/50 bg-gradient-to-br from-indigo-500/80 to-slate-900 px-4 py-3 font-mono text-sm font-bold text-cyan-200 shadow-[6px_8px_0_#1e1b4b,0_0_35px_rgb(34_211_238/0.5)] sm:text-lg"
                style={{ animation: `float ${4 + (i % 3)}s ease-in-out ${-i}s infinite` }}>
                {thing}
              </div>
            </div>
          );
        })}
      </div>

      {/* centre login button: pinned above everything, styled inline so other CSS cannot hide it */}
      {step !== 1 && step !== 2 && (
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 288, height: 288, zIndex: 50 }}>
          {[0, 1, 2].map((i) => (
            <span key={i} aria-hidden="true" className="pointer-events-none absolute rounded-full border-2 border-dashed border-violet-300/60"
              style={{ inset: i * 24 - 24, animation: `orbit ${9 + i * 4}s linear infinite ${i % 2 ? "reverse" : ""}` }} />
          ))}
          <button type="button" onClick={() => setStep(1)} className="transition hover:scale-105"
            style={{
              position: "absolute", left: 64, top: 64, width: 160, height: 160, padding: 0, zIndex: 1,
              borderRadius: "50%", border: 0, cursor: "pointer", fontSize: 20, fontWeight: 900, lineHeight: 1.3, color: "#020617",
              background: "linear-gradient(135deg, #a5f3fc, #60a5fa, #8b5cf6)",
              boxShadow: "0 12px 0 #312e81, 0 0 80px rgba(129,140,248,0.9), inset 0 6px 16px rgba(255,255,255,0.8)",
            }}>
            Developer<br />login
          </button>
        </div>
      )}

      <div className="relative box-border flex min-h-full items-center justify-center px-4 py-8 [perspective:1200px]">
        {step === 1 && (
          <div className="text-center" style={{ animation: "welcome 2.2s ease both" }}>
            <p className="m-0 text-2xl text-cyan-200">Welcome</p>
            <h1 className="m-0 text-8xl font-black [text-shadow:0_2px_#a5b4fc,0_5px_#6366f1,0_9px_#312e81,0_25px_40px_#000] sm:text-9xl">Letif</h1>
          </div>
        )}

        {step === 2 && (
          <div className="w-full max-w-3xl transition-all duration-1000 starting:scale-50 starting:opacity-0 starting:[transform:rotateY(40deg)]">
            {/* slim monitor */}
            <div className="box-border rounded-2xl border-[6px] border-solid border-slate-900 bg-slate-100 shadow-[0_0_0_1px_#94a3b8,0_40px_100px_rgb(0_0_0/0.7),0_0_90px_rgb(99_102_241/0.5)]">
              <div className="flex min-h-[440px] items-center justify-center p-4">
                <form onSubmit={submit} className="box-border flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-slate-900 shadow-lg sm:p-8">
                  <div className="text-center">
                    <h1 className="m-0 text-4xl font-black text-blue-600">Letif</h1>
                    <h2 className="mb-0 mt-2 text-2xl font-normal">Sign in</h2>
                    <p className="m-0 text-sm text-slate-500">to continue to the admin panel</p>
                  </div>
                  <Field label="Email" type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
                  <Field label="Password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password
                  </label>
                  {error && <p role="alert" className="m-0 text-sm text-red-600">{error}</p>}
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => setStep(0)} className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-blue-600">Back</button>
                    <button type="submit" disabled={busy} className="cursor-pointer rounded-full border-0 bg-blue-600 px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
                      {busy ? "Signing in…" : "Sign in"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            {/* slim stand */}
            <div aria-hidden="true" className="mx-auto h-16 w-24 bg-gradient-to-b from-slate-500 to-slate-300 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
            <div aria-hidden="true" className="mx-auto h-2.5 w-56 rounded-full bg-gradient-to-b from-slate-200 to-slate-500 shadow-[0_18px_30px_rgb(0_0_0/0.8)]" />
          </div>
        )}
      </div>
    </div>
  );
}