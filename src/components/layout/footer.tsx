import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { CurrentYear } from "@/components/ui/current-year";
import { OtuWebring } from "@/components/ui/otu-webring";
import { navLinks, profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/" className="font-mono text-sm text-bone">
              sunny<span className="text-ember">.</span>patel
            </Link>
            <p className="mt-2 font-mono text-xs text-muted">
              Software developer, {profile.location}
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted"
          >
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="transition-colors hover:text-bone"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 gap-5 font-mono text-xs">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted transition-colors hover:text-bone"
            >
              GitHub
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted transition-colors hover:text-bone"
            >
              LinkedIn
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="text-muted transition-colors hover:text-bone"
            >
              Email
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 font-mono text-[0.7rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          {/* on mobile the webring shares the copyright line (no extra row);
              sm:contents flattens this so it becomes the centered middle item on desktop */}
          <div className="flex items-center justify-between gap-4 sm:contents">
            <span>
              © <CurrentYear built={new Date().getFullYear()} /> Sunny Patel
            </span>
            <OtuWebring />
          </div>
          <span>Designed and built from scratch.</span>
        </div>
      </Container>
    </footer>
  );
}
