import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { RevealText } from "@/components/motion/reveal-text";
import { Reveal, RiseIn } from "@/components/ui/reveal";
import { Parallax } from "@/components/motion/parallax";
import { ProjectWindow } from "@/components/ui/project-window";
import { RichText } from "@/components/ui/rich-text";
import { ProjectSignals, ActivePill } from "@/components/ui/project-signals";
import { GithubIcon } from "@/components/ui/icons";
import { CiteBlock } from "@/components/ui/cite-block";
import { JsonLd, breadcrumbs, personId } from "@/components/ui/json-ld";
import { projects, siteUrl, WEB_PROJECTS } from "@/content/site";
import { openGraph } from "@/lib/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.oneLiner,
    openGraph: { ...openGraph, type: "article" },
  };
}

export default async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  const idx = projects.findIndex((x) => x.slug === slug);
  const next = projects[(idx + 1) % projects.length];
  const paras = p.detail.split(/\n\n+/);

  return (
    <div className="pt-28 pb-28">
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              name: p.name,
              description: p.oneLiner,
              url: `${siteUrl}/projects/${p.slug}`,
              image: `${siteUrl}${p.image}`,
              codeRepository: p.links.repo,
              author: { "@id": personId },
              ...(p.cite && { identifier: p.cite.doi, sameAs: p.cite.doi }),
            },
            breadcrumbs(["Projects", "/projects"], [p.name, `/projects/${p.slug}`]),
          ],
        }}
      />
      <Container>
        <Link
          href="/projects"
          className="group inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-bone"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>

        <div className="mt-9 flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="text-ember tabular-nums">{p.year}</span>
          <span className="h-px w-6 bg-line" />
          <span className="text-muted">{p.tagline}</span>
          {p.active && (
            <span className="inline-flex items-center gap-3">
              <span className="h-px w-6 bg-line" />
              <ActivePill />
            </span>
          )}
        </div>

        <RevealText
          as="h1"
          className="mt-4 font-display text-[2.8rem] font-semibold leading-[0.98] tracking-[-0.03em] text-bone sm:text-6xl"
        >
          {p.name}
        </RevealText>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-bone-dim sm:text-xl">
          {p.oneLiner}
        </p>

        <div className="mt-7 flex items-center gap-6 font-mono text-sm">
          {p.links.live && (
            <a
              href={p.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-ember transition-colors hover:text-ember-bright"
            >
              Live
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
          {p.links.repo && (
            <a
              href={p.links.repo}
              target="_blank"
              rel="noopener noreferrer"
              className={
                p.links.live
                  ? "inline-flex items-center gap-1.5 text-muted transition-colors hover:text-bone"
                  : "inline-flex items-center gap-1.5 text-ember transition-colors hover:text-ember-bright"
              }
            >
              <GithubIcon className="h-4 w-4" />
              Source
            </a>
          )}
          {p.links.docs && (
            <a
              href={p.links.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-muted transition-colors hover:text-bone"
            >
              Docs
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
        </div>

        <ProjectSignals metrics={p.metrics} badges={p.badges} className="mt-9" />
      </Container>

      <Container className="mt-14">
        <div className="mx-auto max-w-[980px]">
          <RiseIn>
            <Parallax speed={0.96}>
              <ProjectWindow
                src={p.image}
                sizes="(min-width: 1060px) 980px, 100vw"
                alt={p.imageAlt ?? `${p.name} screenshot`}
                url={WEB_PROJECTS.includes(p.slug) ? p.links.live : undefined}
                objectPosition={p.imagePosition}
                glow
                preload
              />
            </Parallax>
          </RiseIn>
        </div>
      </Container>

      <Container className="mt-16 grid gap-12 lg:grid-cols-[1.55fr_1fr] lg:gap-16">
        <div className="space-y-5 text-[1.05rem] leading-relaxed text-bone-dim">
          {paras.map((para, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <p>
                <RichText text={para} />
              </p>
            </Reveal>
          ))}
        </div>

        <div className="lg:border-l lg:border-line lg:pl-12">
          <Eyebrow as="h2">highlights</Eyebrow>
          <ul className="mt-5 space-y-3">
            {p.highlights.map((h, i) => (
              <li
                key={i}
                className="flex gap-3 text-[0.95rem] leading-relaxed text-bone-dim"
              >
                <span className="mt-[0.8em] h-px w-3 shrink-0 bg-ember/60" />
                <span>
                  <RichText text={h} />
                </span>
              </li>
            ))}
          </ul>

          <Eyebrow as="h2" className="mt-10">built with</Eyebrow>
          <ul className="mt-5 flex flex-wrap gap-2 font-mono text-[0.78rem]">
            {p.stack.map((s) => (
              <li
                key={s}
                className="rounded-sm bg-surface px-2.5 py-1 text-bone-dim"
              >
                {s}
              </li>
            ))}
          </ul>

          {p.team && (
            <>
              <Eyebrow as="h2" className="mt-10">team</Eyebrow>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-bone-dim">
                {p.team}
              </p>
            </>
          )}
        </div>
      </Container>

      {p.cite && <CiteBlock {...p.cite} />}

      <Container className="mt-24 border-t border-line pt-10">
        <Link
          href={`/projects/${next.slug}`}
          className="group flex items-center justify-between gap-4"
        >
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Next project
          </span>
          <span className="inline-flex items-center gap-2 font-display text-xl font-semibold text-bone transition-colors group-hover:text-ember sm:text-2xl">
            {next.name}
            <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </Container>
    </div>
  );
}
