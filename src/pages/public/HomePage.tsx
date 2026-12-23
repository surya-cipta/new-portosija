import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useApiData } from "../../hooks/useApiData";
import { platformApi, projectsApi, studentsApi } from "../../services/api";
import { Reveal } from "../../components/common/Reveal";
import { SectionHeading } from "../../components/common/SectionHeading";
import { LinkButton } from "../../components/common/Button";
import { SchoolLockup } from "../../components/common/Logo";
import { ProjectCard } from "../../components/project/ProjectCard";
import { StudentRow } from "../../components/student/StudentCard";
import { AREA_OF_INTEREST_SUGGESTIONS } from "../../config/taxonomy";

const rotatingMessages = [
  "Presented by 8th Generation of SIJA.",
  "A showcase of technology, creativity, and innovation of our generation.",
  "Meet the talents and explore the work of our SIJA generation.",
];

const principles = [
  {
    index: "01",
    title: "Built to solve",
    body: "We start with a question or a problem and build something to address it.",
  },
  {
    index: "02",
    title: "Beyond aesthetics",
    body: "We design for how people use things, not just how they look.",
  },
  {
    index: "03",
    title: "Made through iteration",
    body: "We test, rethink, and revise as we learn what works.",
  },
];

function HeroCopy() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % rotatingMessages.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-3">
      <span className="relative flex size-2 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-electric" />
      </span>
      <div className="relative h-5 min-w-0 flex-1 overflow-hidden" aria-live="polite">
        <p key={index} className="animate-fade-in text-[0.8125rem] font-medium text-ink-soft">
          {rotatingMessages[index]}
        </p>
      </div>
      <span className="hidden shrink-0 font-mono text-[0.5625rem] tracking-[0.12em] text-ink-faint sm:block">
        {String(index + 1).padStart(2, "0")} / 03
      </span>
    </div>
  );
}

function HeroComposition() {
  const { data } = useApiData(() => studentsApi.list(), "home-student-count");
  return (
    <div className="relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-navy sm:aspect-[5/6] lg:aspect-[4/5]">
        <img
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
          alt="SIJA students working together in the studio"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover opacity-75 saturate-0 contrast-110"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(82,107,255,0.5) 0%, rgba(10,16,32,0) 45%, rgba(232,68,46,0.18) 100%)",
          }}
        />
        <div className="absolute inset-0 grid-lines-dark opacity-40" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <div>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-white/55">
              Generation index
            </p>
            <p className="mt-1 text-[0.8125rem] font-semibold text-white/90">SIJA / Eight</p>
          </div>
          <span className="size-2.5 bg-signal" />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-white/50">
                Class of
              </p>
              <p className="mt-1 font-serif text-4xl italic leading-none text-white sm:text-5xl">
                2026
              </p>
            </div>
            <span className="text-[5.5rem] font-bold leading-[0.72] tracking-[-0.08em] text-white/15 sm:text-[7rem]">
              08
            </span>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-3">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-white/55">
              Technology · Creativity · Innovation
            </span>
            <span className="font-mono text-[0.5625rem] text-white/45">BKS / ID</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-4 w-[11.5rem] border border-line bg-paper p-4 shadow-[0_20px_50px_rgba(29,29,27,0.14)] sm:-left-6 sm:w-[13rem] sm:p-5">
        <div className="flex items-center justify-between">
          <p className="label-sm text-ink-faint">Our generation</p>
          <Asterisk size={13} className="text-signal" />
        </div>
        <p className="mt-2 text-4xl font-extrabold leading-none tracking-[-0.05em] text-ink">
          {data?.length ?? "—"}<span className="text-electric">.</span>
        </p>
        <p className="mt-2 text-[0.6875rem] leading-snug text-ink-soft">
          students. One shared studio. Different ways of thinking.
        </p>
      </div>
    </div>
  );
}

function FeaturedProjects() {
  const { data, loading } = useApiData(() => projectsApi.listFeatured(), "home-featured-projects");
  const projects = data ?? [];
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(true);

  const railItemClass =
    "w-[78vw] max-w-[19rem] shrink-0 snap-start sm:w-[21rem] lg:w-[22.5rem]";

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const sync = () => {
      setCanScrollBack(rail.scrollLeft > 8);
      setCanScrollForward(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 8);
    };

    sync();
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      rail.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [projects.length]);

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector<HTMLElement>("[data-project-card]");
    const step = (card?.offsetWidth ?? 320) + 20;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollBy({ left: direction * step, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section className="container-wide pb-24 pt-20 sm:pt-24 lg:pb-32">
      <SectionHeading
        index="01"
        eyebrow="Selected work"
        title={
          <>
            From ideas
            <br />
            <span className="serif-accent text-electric">to projects.</span>
          </>
        }
        description="Student projects shaped by curiosity, creativity, and collaboration."
        action={
          <Link
            to="/projects"
            className="link-arrow text-sm text-ink"
          >
            View all projects <ArrowUpRight size={16} />
          </Link>
        }
      />

      {loading ? (
        <div className="mt-12 flex gap-5 overflow-hidden">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className={railItemClass}>
              <div className="aspect-[16/10] animate-pulse bg-mist" />
              <div className="mt-5 space-y-3">
                <div className="h-7 w-2/3 animate-pulse bg-mist" />
                <div className="h-4 w-full animate-pulse bg-mist" />
                <div className="h-4 w-4/5 animate-pulse bg-mist" />
                <div className="h-8 w-full animate-pulse bg-mist" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <Reveal className="mt-12">
            <div
              ref={railRef}
              role="region"
              aria-label="Project gallery"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  scrollRail(1);
                }
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  scrollRail(-1);
                }
              }}
              className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
            >
              {projects.map((project, index) => (
                <div key={project.id} data-project-card className={railItemClass}>
                  <ProjectCard project={project} size="compact" index={index} />
                </div>
              ))}
            </div>
          </Reveal>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <p className="max-w-md text-xs leading-relaxed text-ink-faint">
              <span className="font-semibold text-ink-soft">
                {projects.length} selected projects.
              </span>{" "}
              Drag, scroll, or use the arrows to move through the gallery.
            </p>
            <div className="flex items-center gap-2">
              <span className="mr-2 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                Project gallery
              </span>
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                disabled={!canScrollBack}
                aria-label="Scroll to previous projects"
                className="grid size-10 place-items-center border border-line bg-paper text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                disabled={!canScrollForward}
                aria-label="Scroll to next projects"
                className="grid size-10 place-items-center border border-line bg-paper text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function FeaturedStudents() {
  const { data, loading } = useApiData(() => studentsApi.listFeatured(), "home-featured-students");
  const students = data ?? [];

  return (
    <section className="border-t border-line bg-canvas">
      <div className="container-wide py-24 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="label mb-5 flex items-center gap-3 text-ink-faint">
                <span className="text-electric-dark">02</span>
                <span className="h-px w-8 bg-ink/20" />
                The talent
              </p>
              <h2 className="display-lg text-ink">
                The minds
                <br />
                behind the
                <br />
                <span className="serif-accent text-electric">pixels.</span>
              </h2>
              <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-ink-soft">
                Every portfolio tells a different story: what we’re learning, how we work, and how we bring ideas to life.
              </p>
              <Link
                to="/students"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-electric"
              >
                View all students <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border-b border-line">
              {loading
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-5 border-t border-line py-4"
                    >
                      <div className="size-10 animate-pulse bg-mist" />
                      <div className="h-14 w-14 animate-pulse bg-mist" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-40 animate-pulse bg-mist" />
                        <div className="h-3 w-64 animate-pulse bg-mist" />
                      </div>
                    </div>
                  ))
                : students.map((student, index) => (
                    <Reveal key={student.id} delay={index * 60}>
                      <StudentRow student={student} index={index} />
                    </Reveal>
                  ))}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                Featured profiles · updated weekly
              </p>
              <Link
                to="/students"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-electric"
              >
                Explore the directory <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function GenerationOverview() {
  const { data } = useApiData(() => platformApi.overview(), "platform-overview");

  const stats = [
    { value: String(data?.totalStudents ?? 80), label: "Students in the generation", meta: "One cohort" },
    { value: String(data?.areas ?? 7).padStart(2, "0"), label: "Areas of interest", meta: "One shared studio" },
    { value: String(data?.projects ?? 73), label: "Projects and experiments", meta: "School + personal" },
    { value: "08", label: "Generation", meta: "Class of 2026" },
  ];

  return (
    <section className="grain relative overflow-hidden bg-navy text-canvas">
      <div className="absolute inset-0 grid-lines-dark opacity-60" />
      <div
        className="pointer-events-none absolute -right-20 top-10 size-[28rem] rounded-full opacity-25 blur-[100px]"
        style={{ backgroundColor: "#526BFF" }}
      />
      <div className="container-wide relative z-10 py-24 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="label mb-6 flex items-center gap-3 text-canvas/40">
              <span className="text-electric">03</span>
              <span className="h-px w-8 bg-canvas/20" />
              Generation overview
            </p>
            <h2 className="display-lg text-canvas">
  One generation.
  <br />
  <span className="whitespace-nowrap">
    <span className="serif-accent text-electric">Different</span> minds.
  </span>
  <br />
  One vision.
</h2>
            <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-canvas/55">
              We’re the 8th generation of SIJA at SMK Negeri 9 Bekasi. We bring different interests in software, networks, data, and design to the work we build together.
            </p>
            <Link
              to="/about"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-canvas transition hover:text-electric"
            >
              About our generation <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="lg:col-span-7 lg:pl-10">
            <div className="grid grid-cols-2 gap-px bg-white/10">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-navy p-6 sm:p-8">
                  <p className="text-[clamp(2.5rem,5vw,4.75rem)] font-extrabold leading-none tracking-[-0.06em] text-canvas">
                    {stat.value}
                  </p>
                  <p className="mt-4 max-w-[9rem] text-sm font-medium leading-snug text-canvas/70">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-canvas/30">
                    {stat.meta}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-canvas/35">
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-emerald-400" /> {data?.totalStudents ?? 80}{" "}
                student profiles in the directory
              </span>
              <span>·</span>
              <span>Official school platform</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutGeneration() {
  return (
    <section className="container-wide py-24 lg:py-32">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-6">
          <p className="label mb-6 flex items-center gap-3 text-ink-faint">
            <span className="text-electric">04</span>
            <span className="h-px w-8 bg-ink/20" />
            Where ideas take shape
          </p>
          <h2 className="display-lg text-ink">
            Still learning.
            <br />
            Always creating.
            <br />
            <span className="serif-accent text-electric">Building</span> together.
          </h2>
          <div className="mt-7 max-w-xl space-y-4 text-[0.95rem] leading-relaxed text-ink-soft">
            <p>
              Through SIJA (Sistem Informasi Jaringan &amp; Aplikasi), we explore how software, networks, data, and design work together.
            </p>
            <p>
              Our projects show what we’re trying, what we’re improving, and what we want to build next.
            </p>
          </div>
          <LinkButton to="/about" variant="outline" className="mt-8" iconRight={<ArrowUpRight size={15} />}>
            Read the full story
          </LinkButton>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-6">
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden bg-mist">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                alt="Students collaborating on a project"
                loading="lazy"
                className="h-full w-full object-cover grayscale transition duration-700 hover:grayscale-0"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-navy/15" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 to-transparent p-6">
                <p className="max-w-md font-serif text-2xl italic leading-tight text-white/95">
                  “The best work happened when nobody knew exactly what they were doing yet.”
                </p>
                <p className="mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-white/50">
                  Studio note · SIJA Digital Lab
                </p>
              </div>
            </div>
            <div className="absolute -right-3 -top-3 size-16 border-r-2 border-t-2 border-signal" />
          </div>
        </Reveal>
      </div>

      <div className="mt-20 grid gap-px border-t border-line pt-10 md:grid-cols-3">
        {principles.map((principle, index) => (
          <Reveal key={principle.index} delay={index * 80}>
            <div className="border-t border-ink/20 pt-5 md:border-t-0 md:pr-10">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.625rem] text-electric">{principle.index}</span>
                <Sparkles size={13} className="text-ink-faint" />
              </div>
              <h3 className="mt-8 text-lg font-bold tracking-[-0.02em] text-ink">
                {principle.title}
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
                {principle.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function ClosingCTA() {
  return (
    <section className="container-wide pb-24 lg:pb-32">
      <Reveal>
        <div className="relative overflow-hidden bg-electric px-6 py-14 text-white sm:px-10 sm:py-16 lg:px-16">
          <div className="absolute inset-0 grid-lines opacity-20" />
          <div className="absolute -bottom-24 -right-16 size-72 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-white/65">
                Beyond the portfolio
              </p>
              <h2 className="mt-4 max-w-2xl text-[clamp(2.2rem,5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.045em]">
                Got an idea?
                <br />
                <span className="font-serif font-normal italic">Let’s build it.</span>
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/70">
                Meet our students, explore their work, and get in touch if you’d like to build something together.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <LinkButton to="/students" variant="light" size="lg" iconRight={<ArrowRight size={15} />}>
                Explore students
              </LinkButton>
              <LinkButton
                to="/projects"
                size="lg"
                className="border border-white/30 bg-transparent text-white hover:bg-white hover:text-ink"
              >
                Browse projects
              </LinkButton>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function HomePage() {
  useDocumentTitle();

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="container-wide relative z-10 pb-16 pt-8 sm:pb-20 sm:pt-10 lg:pb-24">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
            <SchoolLockup />
            <p className="max-w-xs text-[0.6875rem] leading-relaxed text-ink-faint sm:text-right">
              Official student portfolio platform
              <br className="hidden sm:block" /> of the 8th SIJA generation.
            </p>
          </div>

          <div className="mt-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8 lg:pr-6">
              <HeroCopy />
              <h1 className="display-xl mt-6 text-ink">
                <span className="block animate-fade-up">The faces</span>
                <span className="block animate-fade-up [animation-delay:80ms]">
                  of a <span className="serif-accent text-electric">digital</span>
                </span>
                <span className="block animate-fade-up [animation-delay:160ms]">
                  tomorrow.
                  <span className="ml-3 inline-block size-3 bg-signal align-middle sm:size-4" />
                </span>
              </h1>

              <div className="mt-9 grid gap-8 border-t border-line pt-6 sm:grid-cols-[1.25fr_1fr] sm:items-end">
                <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
                  Explore our projects, meet the people behind them, and see what we’re building.
                </p>
                <div className="flex flex-wrap gap-3 sm:justify-end">
                  <Link
                    to="/students"
                    className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-ink px-[22px] py-3.5 text-[0.9375rem] font-medium text-canvas transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric active:translate-y-0"
                  >
                    Explore students
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </Link>
                  <Link
                    to="/projects"
                    className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-ink/25 px-[22px] py-3.5 text-[0.9375rem] font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-canvas active:translate-y-0"
                  >
                    Discover projects
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <HeroComposition />
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink-faint">
            <span>SMK Negeri 9 Bekasi · Sistem Informasi Jaringan &amp; Aplikasi</span>
            <a
              href="#featured-projects"
              className="inline-flex items-center gap-2 text-ink-soft transition hover:text-electric"
            >
              Scroll to explore <ArrowDown size={12} />
            </a>
            <span>8th Generation / 2026</span>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-navy bg-navy py-3.5 text-canvas">
        <div className="flex w-max animate-marquee items-center">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {AREA_OF_INTEREST_SUGGESTIONS.map((specialization) => (
                <span
                  key={`${copy}-${specialization}`}
                  className="flex items-center gap-5 px-5 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-canvas/70"
                >
                  <Asterisk size={11} className="text-electric" />
                  {specialization}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div id="featured-projects">
        <FeaturedProjects />
      </div>
      <FeaturedStudents />
      <GenerationOverview />
      <AboutGeneration />
      <ClosingCTA />
    </>
  );
}