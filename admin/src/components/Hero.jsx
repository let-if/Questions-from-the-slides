import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { GRAD } from "../ui.js";

export default function Hero({ name, pending, onReview }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = String(name || "Admin").trim().split(/\s+/)[0];

  return (
    <section
      className="fade-up relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/25 sm:p-8"
      style={{ backgroundImage: GRAD.brand }}
    >
      <div className="shine pointer-events-none absolute inset-0 overflow-hidden" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-28 right-28 h-56 w-56 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute left-1/3 top-6 h-3 w-3 rounded-full bg-white/40" />
      <div className="pointer-events-none absolute bottom-8 left-1/2 h-2 w-2 rounded-full bg-white/40" />
      <Sparkles className="float-slow absolute right-8 top-8 hidden h-12 w-12 text-white/40 sm:block" />

      <div className="relative">
        <p className="text-sm font-semibold text-white/80">{greeting}</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Welcome back, {first}</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          {pending > 0
            ? `${pending} payment${pending === 1 ? " is" : "s are"} waiting for your review.`
            : "Everything is reviewed. New payments appear here automatically."}
        </p>

        {pending > 0 ? (
          <button
            onClick={onReview}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Review now <ArrowRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </section>
  );
}