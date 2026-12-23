"use client";

import { useState } from "react";
import { send } from "@emailjs/browser";
import { ArrowRight } from "lucide-react";
import { ctaClass } from "@/components/ui/primitives";
import { profile } from "@/content/profile";

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

// a stalled request never settles on its own
const expire = (ms: number) =>
  new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("timed out")), ms));

type Status = "idle" | "sending" | "sent" | "error";
type Errors = { name?: string; email?: string; message?: string };

const field =
  "w-full rounded-md border border-field bg-surface px-4 py-3 text-bone placeholder:text-muted outline-none transition-colors focus:border-ember aria-[invalid=true]:border-ember";
const label = "font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted";
const errCls = "mt-1.5 block font-mono text-[0.7rem] text-ember";

// gmail names have six characters or more, and the listed domains take no mail; each would bounce the auto-reply
const undeliverable =
  /^[^@+]{1,5}(\+[^@]*)?@(gmail|googlemail)\.com$|@(example\.(com|net|org)|test\.com|company\.com)$/i;

function validate(d: Record<string, string>): Errors {
  const e: Errors = {};
  if (!d.name?.trim()) e.name = "What should I call you?";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email ?? ""))
    e.email = "A valid email so I can reply.";
  else if (undeliverable.test(d.email)) e.email = "That address can't receive mail. Mind checking it?";
  if (!d.message?.trim()) e.message = "Add a line or two.";
  return e;
}

// celebratory burst in the site palette only, never the default rainbow
async function celebrate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { default: confetti } = await import("canvas-confetti");
  const colors = ["#d9663d", "#e8794e", "#ede8dc", "#b5431f"];
  confetti({ particleCount: 70, spread: 68, startVelocity: 38, scalar: 0.9, ticks: 170, origin: { y: 0.7 }, colors });
  window.setTimeout(
    () => confetti({ particleCount: 30, spread: 90, scalar: 0.8, ticks: 150, origin: { y: 0.75 }, colors }),
    140
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const busy = status === "sending" || status === "sent";

  function onInput(e: React.InputEvent<HTMLFormElement>) {
    const { name } = e.target as HTMLInputElement;
    if (name in errors) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status === "sent") setStatus("idle"); // a second message can follow the first
  }

  async function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const v = validate(data);
    setErrors(v);
    const firstErr = Object.keys(v)[0];
    if (firstErr) {
      setStatus("error");
      setServerError("");
      requestAnimationFrame(() => document.getElementById(firstErr)?.focus());
      return;
    }

    if (data.company) {
      setStatus("sent"); // honeypot tripped: pretend success, send nothing
      form.reset();
      return;
    }

    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      setStatus("error");
      setServerError(`Email isn't wired up yet. Reach me at ${profile.email}.`);
      return;
    }

    setStatus("sending");
    setServerError("");
    try {
      // superset of common template var names so it maps to any emailjs template
      const sent = send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          name: data.name,
          from_name: data.name,
          to_name: "Sunny Patel",
          email: data.email,
          from_email: data.email, // the var the template actually reads
          reply_to: data.email,
          user_email: data.email,
          to_email: profile.email,
          message: data.message,
        },
        { publicKey: PUBLIC_KEY }
      );
      await Promise.race([sent, expire(20_000)]);
      setStatus("sent");
      form.reset();
      setErrors({});
      celebrate().catch(() => {}); // decoration only, the message is already sent
    } catch {
      setStatus("error");
      setServerError("Something went wrong. Try email instead.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onInput={onInput}
      className="min-w-0 space-y-5"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="name" className={label}>
            Name
          </label>
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            className={field}
            placeholder="Jane Doe"
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? "err-name" : undefined}
          />
          {errors.name && (
            <span id="err-name" role="alert" className={errCls}>
              {errors.name}
            </span>
          )}
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
            placeholder="jane@company.com"
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "err-email" : undefined}
          />
          {errors.email && (
            <span id="err-email" role="alert" className={errCls}>
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className={label}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className={`${field} resize-none`}
          placeholder="Hey Sunny, we're hiring and your range stood out."
          aria-invalid={errors.message ? "true" : "false"}
          aria-describedby={errors.message ? "err-message" : undefined}
        />
        {errors.message && (
          <span id="err-message" role="alert" className={errCls}>
            {errors.message}
          </span>
        )}
      </div>

      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          aria-disabled={busy} // the native attribute would drop keyboard focus
          className={`${ctaClass} aria-disabled:pointer-events-none aria-disabled:opacity-60`}
        >
          {status === "sending"
            ? "Sending"
            : status === "sent"
              ? "Sent, talk soon"
              : "Send message"}
          {!busy && (
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          )}
        </button>

        <p id="form-status" role="status" aria-live="polite" className="font-mono text-xs">
          {status === "sending" && <span className="sr-only">Sending</span>}
          {status === "error" && serverError && (
            <span className="text-ember">{serverError}</span>
          )}
          {status === "sent" && (
            <span className="text-muted">Thanks. I&apos;ll get back to you shortly.</span>
          )}
        </p>
      </div>
    </form>
  );
}
