"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollBlock } from "@/lib/hooks";
import { profile } from "@/content/profile";

type Cmd = { id: string; group: string; label: string; keywords?: string } & (
  | { to: Route }
  | { href: string }
  | { copy: string }
);

type Content = { projects: { slug: string; name: string; keywords: string }[]; paper: string };

const PAGES: Cmd[] = [
  { id: "home", group: "Go to", label: "Home", to: "/" },
  { id: "work", group: "Go to", label: "Work", keywords: "experience timeline", to: "/work" },
  { id: "projects", group: "Go to", label: "Projects", keywords: "builds shipped", to: "/projects" },
  { id: "about", group: "Go to", label: "About", keywords: "bio story background", to: "/about" },
  { id: "research", group: "Go to", label: "Research", keywords: "paper publication writing", to: "/research" },
  { id: "resume", group: "Go to", label: "Résumé", keywords: "resume cv", to: "/resume" },
  { id: "contact", group: "Go to", label: "Contact", keywords: "email hire reach out", to: "/contact" },
];

const LINKS: Cmd[] = [
  { id: "github", group: "Links", label: "GitHub", keywords: "code source repos", href: profile.socials.github },
  { id: "linkedin", group: "Links", label: "LinkedIn", href: profile.socials.linkedin },
  { id: "copy-email", group: "Actions", label: "Copy email address", keywords: "contact mail", copy: profile.email },
  { id: "download-resume", group: "Actions", label: "Download résumé (PDF)", keywords: "cv", href: profile.resumeFile },
];

function search({ projects, paper }: Content, query: string) {
  const all: Cmd[] = [
    ...PAGES,
    ...projects.map((p) => ({
      id: `project-${p.slug}`,
      group: "Projects",
      label: p.name,
      keywords: p.keywords,
      to: `/projects/${p.slug}` as Route,
    })),
    { id: "paper", group: "Research", label: paper, keywords: "paper publication doi citation", to: "/research" },
    ...LINKS,
  ];
  const q = query.trim().toLowerCase();
  return q ? all.filter((c) => `${c.label} ${c.keywords ?? ""}`.toLowerCase().includes(q)) : all;
}

// branded command menu; opens on cmd/ctrl+k or a "cmdk:open" window event from the nav
export function CommandPalette(content: Content) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    openerRef.current?.focus();
  }, []);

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
  return open ? <Dialog content={content} onClose={close} /> : null;
}

function Dialog({ content, onClose }: { content: Content; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<boolean | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const filtered = search(content, query);
  const groups = [...new Set(filtered.map((c) => c.group))];
  const activeId = filtered[active]?.id;

  useScrollBlock(overlayRef, true);
  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  // keep the active option in view
  useEffect(() => {
    document.getElementById(`cmdk-${activeId}`)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  // long enough to read the confirmation
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(onClose, 900);
    return () => window.clearTimeout(id);
  }, [copied, onClose]);

  const run = async (cmd: Cmd | undefined) => {
    if (!cmd) return;
    if ("copy" in cmd) {
      const write = async () => navigator.clipboard.writeText(cmd.copy);
      return write().then(
        () => setCopied(true),
        () => setCopied(false)
      );
    }
    if ("href" in cmd) window.open(cmd.href, "_blank", "noopener,noreferrer");
    onClose();
    if ("to" in cmd) router.push(cmd.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") setActive((a) => Math.max(0, Math.min(a + 1, filtered.length - 1)));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
    else if (e.key === "Enter") void run(filtered[active]);
    else if (e.key !== "Tab") return; // the input is the dialog's only tab stop; options move via the arrows
    e.preventDefault();
  };

  return (
    <div
      ref={overlayRef}
      role="presentation"
      data-lenis-prevent
      className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[16vh]"
    >
      <button
        type="button"
        aria-label="Close command menu"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 -z-10 bg-ink/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        // focus stays in the input whatever is clicked, so escape and the arrows always work
        onMouseDown={(e) => {
          if (e.target !== inputRef.current) e.preventDefault();
        }}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface shadow-float"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search aria-hidden className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-label="Search commands"
            aria-expanded={filtered.length > 0}
            aria-controls="cmdk-list"
            aria-autocomplete="list"
            aria-activedescendant={activeId ? `cmdk-${activeId}` : undefined}
            placeholder="Jump to a page, link, or action..."
            className="cmdk-input w-full bg-transparent py-3.5 font-mono text-sm text-bone outline-none placeholder:text-muted"
          />
        </div>

        <div role="status">
          {filtered.length === 0 && (
            <div className="px-5 py-8 text-center font-mono text-xs text-muted">No matches.</div>
          )}
          {copied && <span className="sr-only">Copied to clipboard</span>}
        </div>
        <div
          id="cmdk-list"
          role="listbox"
          aria-label="Commands"
          hidden={filtered.length === 0}
          data-overlay-scroll
          className="max-h-[50vh] overflow-y-auto overscroll-contain p-2"
        >
          {groups.map((group) => (
            <div key={group} role="group" aria-label={group}>
              <div
                aria-hidden
                className="px-3 pb-1 pt-3 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted"
              >
                {group}
              </div>
              {filtered.map(
                (c, i) =>
                  c.group === group && (
                    <button
                      key={c.id}
                      type="button"
                      id={`cmdk-${c.id}`}
                      role="option"
                      tabIndex={-1}
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => void run(c)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-3 py-2 text-left font-mono text-sm transition-colors",
                        i === active ? "bg-ember/15 text-bone" : "text-bone-dim"
                      )}
                    >
                      {/* a blocked clipboard leaves the address on screen instead */}
                      <span>{"copy" in c && copied !== null ? (copied ? "Copied" : c.copy) : c.label}</span>
                      {i === active && (
                        <span aria-hidden className="text-[0.7rem] text-ember">
                          &#9166;
                        </span>
                      )}
                    </button>
                  )
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2 font-mono text-[0.62rem] text-muted [&_kbd]:rounded [&_kbd]:border [&_kbd]:border-line [&_kbd]:px-1 [&_kbd]:py-0.5">
          <span>
            <kbd>&uarr;</kbd> <kbd>&darr;</kbd> navigate
          </span>
          <span>
            <kbd>&#9166;</kbd> select
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
