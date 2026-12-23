import { useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { ArrowUpRight, Award, Braces, ChevronLeft, ChevronRight, Compass, Layers3, Sparkle, Wrench } from "lucide-react";
import { Link } from "react-router";
import type { LikeSummary, PortfolioTheme, Project, Student } from "../../types";
import { calculateAge, cn, defaultPrivacy, readableAccent } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { LikeButton } from "../common/LikeButton";
import { ProjectCover } from "../project/ProjectCover";

interface PortfolioViewProps {
  student: Student;
  theme: PortfolioTheme;
  projects: Project[];
  likes?: LikeSummary | null;
  className?: string;
  footerActions?: ReactNode;
}

type TabId = "about" | "skills" | "projects";

const tabs: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills & Tools" },
  { id: "projects", label: "Projects" },
];

const headingFonts = {
  sans: "var(--font-sans)",
  serif: "var(--font-serif)",
  mono: "var(--font-mono)",
};

const socialBases: Readonly<Record<string, string>> = {
  instagram: "https://www.instagram.com/",
  linkedin: "https://www.linkedin.com/in/",
  github: "https://github.com/",
};

function webLink(value: string, base?: string) {
  const clean = value.trim();
  if (!clean) return "";
  let candidate = clean;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#]|$)/i.test(clean)) {
    candidate = `https://${clean}`;
  } else if (base && /^@?[\w.-]+$/.test(clean)) {
    candidate = base + clean.replace(/^@/, "");
  } else if (!/^https?:\/\//i.test(clean)) {
    return "";
  }
  try {
    const url = new URL(candidate);
    return url.hostname.includes(".") && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function PortfolioView({
  student,
  theme,
  projects,
  likes,
  className,
  footerActions,
}: PortfolioViewProps) {
  const uid = useId();
  const buttons = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const [selected, setSelected] = useState<TabId>("about");

  const showSection = (type: "about" | "skills" | "projects" | "contact") =>
    theme.sections.find((section) => section.type === type)?.visible !== false;
  const visibleTabs = tabs.filter(({ id }) => id === "about" || showSection(id));
  const current = visibleTabs.some(({ id }) => id === selected) ? selected : "about";
  const currentIndex = visibleTabs.findIndex(({ id }) => id === current);
  const previousTab = visibleTabs[currentIndex - 1];
  const nextTab = visibleTabs[currentIndex + 1];
  const privacy = { ...defaultPrivacy, ...student.privacy };
  const showContact = showSection("contact");
  const age = privacy.dateOfBirth ? calculateAge(student.dateOfBirth) : null;
  const email = showContact && privacy.email ? student.email?.trim() : "";
  const phone = showContact && privacy.phone ? student.phone?.trim() : "";
  const socials = showContact && privacy.socials
    ? [
        ...student.socials.map(({ label, url }) => ({ label, url: webLink(url, socialBases[label.toLowerCase()]) })),
        { label: "Facebook", url: webLink(student.facebook ?? "", "https://facebook.com/") },
        { label: "LINE", url: webLink(student.line ?? "", "https://line.me/ti/p/~") },
        { label: "Telegram", url: webLink(student.telegram ?? "", "https://t.me/") },
      ].filter(({ url }) => Boolean(url))
    : [];
  const details = [
    { label: "Class", value: student.className },
    { label: "Cohort", value: student.cohort },
    { label: "Location", value: privacy.location ? student.location : "" },
    { label: "Age", value: age === null ? "" : `${age} years old` },
    { label: "Email", value: email ? <a className="underline underline-offset-4" href={`mailto:${email}`}>{email}</a> : "" },
    { label: "Phone", value: phone ? <a className="underline underline-offset-4" href={`tel:${phone.replace(/[^+0-9]/g, "")}`}>{phone}</a> : "" },
  ].filter(({ value }) => Boolean(value));
  const published = projects.filter(({ status }) => status === "published");
  const achievements = theme.sections.find(({ type }) => type === "achievements")?.visible
    ? student.achievements
    : [];
  const interests = Array.from(new Set(
    [...student.areasOfInterest, ...(student.interests ?? [])]
      .map((value) => value.trim())
      .filter(Boolean),
  ));
  const groups = [
    { label: "Skills", values: student.skills, Icon: Layers3 },
    { label: "Interests", values: interests, Icon: Compass },
    { label: "Tools", values: student.tools ?? [], Icon: Wrench },
    { label: "Programming languages", values: student.languages ?? [], Icon: Braces },
  ];
  const accent = readableAccent(theme.accent, theme.background);
  const pageStyle = {
    backgroundColor: theme.background,
    color: theme.text,
    "--portfolio-accent": accent,
    "--portfolio-on-accent": theme.background,
  } as CSSProperties;
  const alternateHeading = theme.heading.trim();
  const intro = theme.intro.trim();
  const bio = student.bio.trim();
  const showIntro = showSection("about") && intro && intro !== bio;
  const calm = "text-current opacity-75";
  const line = "border-current/15";
  const sectionTitle = "text-2xl font-semibold tracking-tight sm:text-3xl";
  const label = "text-xs font-semibold uppercase tracking-widest text-current opacity-75";
  const panelProps = (id: TabId) => ({
    role: "tabpanel",
    id: `${uid}-panel-${id}`,
    "aria-labelledby": `${uid}-tab-${id}`,
    hidden: current !== id,
    tabIndex: 0,
    className: "min-w-0 focus-visible:outline-offset-4",
  });

  const moveTab = (event: KeyboardEvent<HTMLButtonElement>, id: TabId) => {
    const index = visibleTabs.findIndex((tab) => tab.id === id);
    const last = visibleTabs.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = index === 0 ? last : index - 1; break;
      case "ArrowRight": next = index === last ? 0 : index + 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    const target = visibleTabs[next].id;
    setSelected(target);
    buttons.current[target]?.focus();
  };

  return (
    <div className={cn("min-h-screen", className)} style={pageStyle}>
      <div className="mx-auto w-full max-w-5xl px-4 pb-9 pt-7 sm:px-8 sm:pt-12">
        <header className="mb-6 flex flex-col items-start gap-3 sm:mb-14 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              src={student.avatar}
              name={student.name}
              rounded
              className="size-9 shrink-0"
            />
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold">{student.name}</p>
              <p className={cn("text-xs", calm)}>Student portfolio</p>
            </div>
          </div>
          <div className="flex w-full min-w-0 flex-col items-stretch gap-2 sm:w-auto sm:items-end">
            <div
              role="tablist"
              aria-label="Portfolio sections"
              className={cn("flex max-w-full gap-1 rounded-2xl border p-1 sm:rounded-full", line)}
            >
              {visibleTabs.map(({ id, label: title }) => (
                <button
                  key={id}
                  ref={(node) => { buttons.current[id] = node; }}
                  id={`${uid}-tab-${id}`}
                  aria-selected={current === id}
                  aria-controls={`${uid}-panel-${id}`}
                  tabIndex={current === id ? 0 : -1}
                  type="button"
                  role="tab"
                  onClick={() => setSelected(id)}
                  onKeyDown={(event) => moveTab(event, id)}
                  className={cn(
                    "min-h-11 min-w-0 flex-1 rounded-xl px-1.5 py-2 text-xs leading-tight font-semibold transition hover:bg-current/5 sm:flex-none sm:rounded-full sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:px-4",
                    current === id && "bg-[var(--portfolio-accent)] text-[var(--portfolio-on-accent)] hover:bg-[var(--portfolio-accent)]",
                  )}
                >
                  {title}
                </button>
              ))}
            </div>
            {visibleTabs.length > 1 && (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <span className="mr-auto text-xs opacity-75 sm:mr-1">Browse sections</span>
                <button
                  type="button"
                  onClick={() => previousTab && setSelected(previousTab.id)}
                  disabled={!previousTab}
                  aria-label={previousTab ? `Previous section: ${previousTab.label}` : "Previous section"}
                  title={previousTab ? `Go to ${previousTab.label}` : "First section"}
                  className={cn("inline-flex size-11 items-center justify-center rounded-full border transition hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent", line)}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <span aria-live="polite" aria-atomic="true" className="min-w-10 text-center text-xs font-semibold tabular-nums">
                  <span className="sr-only">Section: {visibleTabs[currentIndex].label}. </span>
                  {currentIndex + 1} / {visibleTabs.length}
                </span>
                <button
                  type="button"
                  onClick={() => nextTab && setSelected(nextTab.id)}
                  disabled={!nextTab}
                  aria-label={nextTab ? `Next section: ${nextTab.label}` : "Next section"}
                  title={nextTab ? `Go to ${nextTab.label}` : "Last section"}
                  className={cn("inline-flex size-11 items-center justify-center rounded-full border transition hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent", line)}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </header>

        <main>
          <section {...panelProps("about")}>
              <div className={cn("grid min-w-0 gap-5 border-b pb-7 sm:gap-10 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] md:items-start", line)}>
                <figure className="relative isolate mx-auto w-full max-w-[18rem] overflow-hidden md:mx-0 rounded-2xl border border-white/10 bg-navy px-4 pt-4 text-canvas sm:px-5 sm:pt-5 md:max-w-none">
                  <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
                  <div className="pointer-events-none absolute -bottom-8 -right-7 size-36 rounded-full border border-electric/40" aria-hidden="true" />
                  <div className="pointer-events-none absolute -bottom-12 -right-11 size-44 rounded-full border border-electric/25" aria-hidden="true" />

                  <div className="relative flex items-center justify-between gap-2 font-mono text-[0.625rem] font-medium uppercase tracking-[0.16em] text-canvas/80">
                    <span>SIJA 8TH</span>
                    <span className="flex items-center gap-1.5">
                      <span className="size-1.5 bg-electric" aria-hidden="true" /> PROFILE
                    </span>
                  </div>

                  <div className="relative mb-3 mt-4 pb-2 pr-2">
                    <span className="pointer-events-none absolute inset-0 left-2 top-2 rounded-[0.8rem] border border-electric/75" aria-hidden="true" />
                    <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[4/3] rounded-[0.8rem] border border-white/15 bg-navy md:aspect-[4/5]">
                      <Avatar
                        src={student.avatar}
                        name={student.name}
                        loading="eager"
                        className="size-full text-5xl"
                        imgClassName="object-[center_35%]"
                      />
                    </div>
                    <span className="pointer-events-none absolute -right-1 top-3 text-electric" aria-hidden="true">
                      <Sparkle size={19} fill="currentColor" />
                    </span>
                  </div>

                  <figcaption className="relative -ml-4 mr-8 inline-flex min-h-9 items-center gap-2 rounded-tr-xl bg-canvas px-4 font-mono text-[0.625rem] font-semibold uppercase tracking-wider text-navy sm:-ml-5 sm:px-5">
                    <span className="size-1.5 bg-electric" aria-hidden="true" /> Student portfolio
                  </figcaption>
                </figure>
                <div className="min-w-0">
                  <p className={cn("flex items-center gap-2", label)}>
                    <span className="h-px w-5 bg-electric" aria-hidden="true" /> About
                  </p>
                  <h1
                    className={cn(
                      "mt-2 [overflow-wrap:anywhere] text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-5xl",
                      theme.template === "bold" && "font-extrabold",
                      theme.template === "editorial" && "italic",
                    )}
                    style={{ fontFamily: headingFonts[theme.font] }}
                  >
                    {student.name}
                  </h1>
                  {student.tagline && (
                    <p className="mt-2 break-words text-base font-semibold" style={{ color: accent }}>
                      {student.tagline}
                    </p>
                  )}
                  {socials.length > 0 && (
                    <div className="mt-4">
                      <p className={label}>Links</p>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {socials.map(({ label: title, url }, i) => (
                          <li key={`${title}-${i}`}>
                            <a
                              className={cn("inline-flex min-h-11 items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold hover:bg-current/5", line)}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {title} <ArrowUpRight size={13} aria-hidden="true" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {showSection("about") && (
                    <div className="mt-5 space-y-3 break-words text-sm leading-7 sm:text-base">
                      {alternateHeading && alternateHeading !== student.name && alternateHeading !== student.tagline && (
                        <p className="font-semibold">{alternateHeading}</p>
                      )}
                      {showIntro && <p className="whitespace-pre-line">{intro}</p>}
                      {bio && <p className={cn("whitespace-pre-line", calm)}>{bio}</p>}
                    </div>
                  )}
                  {details.length > 0 && (
                    <dl className={cn("mt-6 grid gap-x-5 gap-y-4 rounded-xl border bg-current/3 p-4 sm:grid-cols-2 sm:p-5", line)}>
                      {details.map(({ label: title, value }) => (
                        <div key={title} className="min-w-0">
                          <dt className={label}>{title}</dt>
                          <dd className="mt-1 [overflow-wrap:anywhere] text-sm">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {likes && (
                    <div className="mt-5">
                      <LikeButton
                        itemType="portfolio"
                        itemId={student.id}
                        count={likes.portfolio}
                        liked={likes.likedPortfolio}
                        label="Like portfolio"
                        className={cn("rounded-full px-3 py-2", line)}
                        style={{ backgroundColor: "transparent", color: theme.text }}
                      />
                    </div>
                  )}
                </div>
              </div>
              {achievements.length > 0 && (
                <section className="mt-6 min-w-0 sm:mt-9">
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <Award size={20} aria-hidden="true" /> Achievements
                  </h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {achievements.map(({ id, title, organization, date, description }) => (
                      <li key={id} className={cn("min-w-0 rounded-xl border p-4 [overflow-wrap:anywhere]", line)}>
                        <h3 className="font-semibold">{title}</h3>
                        {(organization || date) && <p className={cn("mt-1 text-sm", calm)}>{[organization, date].filter(Boolean).join(" · ")}</p>}
                        {description && <p className={cn("mt-2 whitespace-pre-line text-sm", calm)}>{description}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
          </section>

          {showSection("skills") && (
            <section {...panelProps("skills")}>
                <h1 className={sectionTitle}>Skills &amp; Tools</h1>
                {groups.every(({ values }) => values.length === 0) ? (
                  <p className={cn("mt-4 text-sm", calm)}>No skills, interests, or tools added yet.</p>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {groups.filter(({ values }) => values.length > 0).map(({ label: title, values, Icon }) => (
                      <div key={title} className={cn("min-w-0 rounded-xl border bg-current/3 p-5 sm:p-6", line)}>
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-navy text-canvas">
                            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                          </span>
                          <h2 className="text-base font-semibold">{title}</h2>
                        </div>
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {values.map((value, i) => (
                            <li key={`${value}-${i}`} className={cn("max-w-full break-words rounded-full border px-3 py-1.5 text-sm", line)}>
                              {value}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
            </section>
          )}

          {showSection("projects") && (
            <section {...panelProps("projects")}>
                <h1 className={sectionTitle}>Projects</h1>
                {published.length === 0 ? (
                  <p className={cn("mt-4 text-sm", calm)}>No published projects yet.</p>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {published.map((project) => (
                      <article className={cn("min-w-0 overflow-hidden rounded-2xl border", line)} key={project.id}>
                        <Link className="group block" to={`/projects/${project.slug}`}>
                          <div className="relative aspect-[16/9] overflow-hidden">
                            <ProjectCover project={project} />
                          </div>
                          <div className="p-5">
                            <p className={label}>{[project.category, project.year].filter(Boolean).join(" · ")}</p>
                            <h2 className="mt-2 flex items-center justify-between gap-3 break-words text-lg font-semibold group-hover:underline">
                              <span className="min-w-0">{project.title}</span>
                              <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                            </h2>
                            {project.excerpt && <p className={cn("mt-2 break-words text-sm leading-relaxed", calm)}>{project.excerpt}</p>}
                          </div>
                        </Link>
                        {likes && (
                          <div className="px-5 pb-5">
                            <LikeButton
                              itemType="project"
                              itemId={project.id}
                              count={likes.projects[project.id] ?? 0}
                              liked={likes.likedProjects.includes(project.id)}
                              label="Like project"
                              className={cn("rounded-full px-3 py-2", line)}
                              style={{ backgroundColor: "transparent", color: theme.text }}
                            />
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
            </section>
          )}
        </main>
        {footerActions && <footer className="mt-8 flex flex-wrap items-center gap-3">{footerActions}</footer>}
      </div>
    </div>
  );
}