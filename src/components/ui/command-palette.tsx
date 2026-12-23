"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const load = () => import("./command-dialog").then((m) => m.CommandDialog);
type Dialog = Awaited<ReturnType<typeof load>>;

// branded command menu; opens on cmd/ctrl+k or a "cmdk:open" window event from the nav
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  // held in state because a suspense reveal (next/dynamic) would delay the first open by 300ms
  const [Dialog, setDialog] = useState<Dialog | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    openerRef.current?.focus();
  }, []);

  // fetched once the page goes quiet, or right away if someone asks first
  useEffect(() => {
    if (Dialog) return;
    const warm = () => void load().then((d) => setDialog(() => d), () => {});
    if (open) return warm();
    const id = window.setTimeout(warm, 2000);
    return () => window.clearTimeout(id);
  }, [open, Dialog]);

  useEffect(() => {
    const show = () => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      if (open) close();
      else show();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("cmdk:open", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("cmdk:open", show);
    };
  }, [open, close]);

  // mounted per opening, so every open starts with a fresh query
  return open && Dialog ? <Dialog onClose={close} /> : null;
}
