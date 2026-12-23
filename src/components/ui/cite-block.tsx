import { ArrowUpRight } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
import { OrcidIcon } from "@/components/ui/icons";
import { Container, Eyebrow } from "@/components/ui/primitives";

type Props = { apa: string; bibtex: string; doi: string; doiLabel: string; orcid: string };

const kind = "font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted";
const arrow =
  "h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5";

// shared by the paper and any project archived with a doi
export function CiteBlock({ apa, bibtex, doi, doiLabel, orcid }: Props) {
  return (
    <Container className="mt-16">
      <div className="rounded-xl border border-line bg-surface/40 p-6 sm:p-8">
        <Eyebrow as="h2">cite this work</Eyebrow>

        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-line bg-ink/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className={kind}>APA</span>
              <CopyButton text={apa} what="APA citation" />
            </div>
            <p className="mt-2.5 select-all break-words font-mono text-[0.8rem] leading-relaxed text-bone-dim">
              {apa}
            </p>
          </div>

          <div className="rounded-lg border border-line bg-ink/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className={kind}>BibTeX</span>
              <CopyButton text={bibtex} what="BibTeX citation" />
            </div>
            <pre
              tabIndex={0}
              role="region"
              aria-label="BibTeX citation"
              className="mt-2.5 select-all overflow-x-auto font-mono text-[0.72rem] leading-relaxed text-bone-dim"
            >
              {bibtex}
            </pre>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-xs">
          <a
            href={doi}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-ember transition-colors hover:text-ember-bright"
          >
            DOI: {doiLabel}
            <ArrowUpRight className={arrow} />
          </a>
          <a
            href={orcid}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-muted transition-colors hover:text-bone"
          >
            <OrcidIcon className="h-4 w-4" />
            ORCID
            <ArrowUpRight className={arrow} />
          </a>
        </div>
      </div>
    </Container>
  );
}
