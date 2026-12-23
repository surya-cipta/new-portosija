import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Monitor,
  Palette,
  RotateCcw,
  Save,
  Smartphone,
  Type,
} from "lucide-react";
import { DashboardHeader, MiniStatus, Panel } from "../../components/dashboard/ui";
import { Button, LinkButton } from "../../components/common/Button";
import { Field, Textarea } from "../../components/common/Field";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { PortfolioView } from "../../components/portfolio/PortfolioView";
import { useAuth } from "../../context/AuthContext";
import { useApiData } from "../../hooks/useApiData";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { portfolioApi, projectsApi } from "../../services/api";
import type { PortfolioFont, PortfolioTemplate, PortfolioTheme } from "../../types";
import { cn } from "../../utils/format";

const templates: Array<{ value: PortfolioTemplate; label: string; description: string }> = [
  {
    value: "editorial",
    label: "Editorial",
    description: "An italic profile heading with a softer feel.",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "A clean profile heading with simple typography.",
  },
  {
    value: "bold",
    label: "Bold",
    description: "A heavier profile heading with more emphasis.",
  },
];

const fonts: Array<{ value: PortfolioFont; label: string; note: string }> = [
  { value: "sans", label: "Manrope / sans", note: "Modern and neutral" },
  { value: "serif", label: "Instrument / serif", note: "Editorial and warm" },
  { value: "mono", label: "Plex / mono", note: "Technical and precise" },
];

const palettes = [
  {
    name: "Warm editorial",
    background: "#F5F3EE",
    text: "#1D1D1B",
    accent: "#526BFF",
  },
  { name: "Paper & ink", background: "#FCFCF8", text: "#151515", accent: "#2563EB" },
  { name: "Night signal", background: "#0D1117", text: "#F2F0EA", accent: "#526BFF" },
  { name: "Forest", background: "#0F1B16", text: "#F3F6EE", accent: "#4ADE80" },
  { name: "Clay", background: "#FBF1E8", text: "#261C16", accent: "#C2410C" },
  { name: "Ocean", background: "#08131F", text: "#E8F1F8", accent: "#38BDF8" },
];

const cloneTheme = (theme: PortfolioTheme): PortfolioTheme =>
  JSON.parse(JSON.stringify(theme)) as PortfolioTheme;

export function StudentEditorPage() {
  useDocumentTitle("Visual portfolio editor");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const { data: projectData } = useApiData(
    () => (student ? projectsApi.listForStudent(student.id) : Promise.resolve([])),
    `editor-projects-${student?.id ?? "none"}`,
  );
  const [theme, setTheme] = useState<PortfolioTheme | null>(null);
  const [baseline, setBaseline] = useState("");
  const [saving, setSaving] = useState(false);
  const [zoom, setZoom] = useState(0.82);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!student) return;
    setTheme((current) => current ?? cloneTheme(student.theme));
    setBaseline((current) => current || JSON.stringify(student.theme));
  }, [student]);

  const projects = useMemo(
    () => (projectData ?? []).filter((project) => project.status === "published"),
    [projectData],
  );

  if (loading || !student || !theme) return <PageLoader label="Loading editor" />;

  const dirty = JSON.stringify(theme) !== baseline;

  const update = <K extends keyof PortfolioTheme>(key: K, value: PortfolioTheme[K]) => {
    setTheme((current) => (current ? { ...current, [key]: value } : current));
  };

  const updateSection = (id: string, patch: Partial<PortfolioTheme["sections"][number]>) => {
    setTheme((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.id === id ? { ...section, ...patch } : section,
            ),
          }
        : current,
    );
  };

  const save = async () => {
    setSaving(true);
    try {
      await portfolioApi.save(student.username, theme);
      setBaseline(JSON.stringify(theme));
      toast({
        title: "Portfolio design saved",
        message: "Your public page now uses this design.",
        tone: "success",
      });
    } catch (error) {
      toast({
        title: "Could not save design",
        message: error instanceof Error ? error.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setTheme(cloneTheme(student.theme));
    toast({ title: "Design reset", message: "Restored the last saved version.", tone: "info" });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio"
        title="Design the room your work lives in."
        description="Choose a template, colors, and type. Preview the About, Skills & Tools, and Projects tabs before saving."
        actions={
          <>
            <MiniStatus tone={dirty ? "amber" : "green"}>
              {dirty ? "Unsaved changes" : "Saved"}
            </MiniStatus>
            <Button variant="ghost" size="sm" onClick={reset} iconLeft={<RotateCcw size={13} />}>
              Reset
            </Button>
            <Button
              size="sm"
              loading={saving}
              disabled={!dirty}
              onClick={() => void save()}
              iconLeft={<Save size={13} />}
            >
              Save design
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[22rem_1fr]">
        <div className="space-y-6">
          <Panel title="Template" description="The overall typographic voice.">
            <div className="space-y-2">
              {templates.map((template) => (
                <button
                  key={template.value}
                  type="button"
                  onClick={() => update("template", template.value)}
                  className={cn(
                    "w-full border p-3 text-left transition",
                    theme.template === template.value
                      ? "border-electric bg-electric/5"
                      : "border-line bg-canvas hover:border-ink/40",
                  )}
                  aria-pressed={theme.template === template.value}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">{template.label}</span>
                    {theme.template === template.value && (
                      <span className="size-2 rounded-full bg-electric" />
                    )}
                  </div>
                  <p className="mt-1 text-[0.625rem] leading-relaxed text-ink-faint">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Palette" description="Three colours. Keep the contrast readable.">
            <div className="grid grid-cols-3 gap-2">
              {palettes.map((palette) => {
                const selected =
                  theme.background === palette.background &&
                  theme.text === palette.text &&
                  theme.accent === palette.accent;
                return (
                  <button
                    key={palette.name}
                    type="button"
                    onClick={() => {
                      update("background", palette.background);
                      update("text", palette.text);
                      update("accent", palette.accent);
                    }}
                    className={cn(
                      "border p-1.5 transition",
                      selected ? "border-electric" : "border-line hover:border-ink/40",
                    )}
                    title={palette.name}
                    aria-label={`Use palette ${palette.name}`}
                    aria-pressed={selected}
                  >
                    <span className="flex h-8 overflow-hidden">
                      <span className="flex-1" style={{ backgroundColor: palette.background }} />
                      <span className="flex-1" style={{ backgroundColor: palette.text }} />
                      <span className="flex-1" style={{ backgroundColor: palette.accent }} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-3">
              {(
                [
                  ["Background", "background"],
                  ["Text", "text"],
                  ["Accent", "accent"],
                ] as const
              ).map(([label, key]) => (
                <div key={key} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={theme[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className="size-9 shrink-0 cursor-pointer border border-line bg-white p-0.5"
                    aria-label={`${label} colour`}
                  />
                  <div className="flex-1">
                    <p className="font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink-faint">
                      {label}
                    </p>
                    <input
                      value={theme[key]}
                      onChange={(event) => update(key, event.target.value)}
                      className="w-full bg-transparent font-mono text-[0.6875rem] uppercase text-ink outline-none"
                      aria-label={`${label} hex value`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Typography" description="The font used for headlines in your portfolio.">
            <div className="space-y-2">
              {fonts.map((font) => (
                <button
                  key={font.value}
                  type="button"
                  onClick={() => update("font", font.value)}
                  className={cn(
                    "flex w-full items-center justify-between border px-3 py-2 text-left transition",
                    theme.font === font.value
                      ? "border-electric bg-electric/5"
                      : "border-line bg-canvas hover:border-ink/40",
                  )}
                  aria-pressed={theme.font === font.value}
                >
                  <span>
                    <span className="block text-xs font-semibold text-ink">{font.label}</span>
                    <span className="block text-[0.5625rem] text-ink-faint">{font.note}</span>
                  </span>
                  <Type size={14} className="text-ink-faint" />
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Words" description="Optional extra text inside the About tab.">
            <div className="space-y-4">
              <Field label="About headline" htmlFor="editor-heading" hint="Keep it short">
                <Textarea
                  id="editor-heading"
                  value={theme.heading}
                  onChange={(event) => update("heading", event.target.value)}
                  rows={2}
                />
              </Field>
              <Field label="Introduction" htmlFor="editor-intro" hint={`${theme.intro.length} characters`}>
                <Textarea
                  id="editor-intro"
                  value={theme.intro}
                  onChange={(event) => update("intro", event.target.value)}
                  rows={5}
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Portfolio tabs"
            description="About opens first, followed by Skills & Tools and Projects. This order is fixed."
          >
            <p className="mb-3 text-xs leading-relaxed text-ink-soft">
              You can hide the bio or contact links inside About, or hide either of the other tabs.
              Achievements appear below your bio when visible; experience stays in your dashboard.
            </p>
            <ul className="space-y-1.5">
              {([
                ["about", "Bio in About"],
                ["contact", "Contact links in About"],
                ["achievements", "Achievements in About"],
                ["skills", "Skills & Tools"],
                ["projects", "Projects"],
              ] as const).map(([type, label]) => {
                const section = theme.sections.find((item) => item.type === type);
                if (!section && type !== "achievements") return null;
                const visible = section?.visible ?? false;
                return (
                  <li key={type} className="flex items-center justify-between gap-2 border border-line bg-canvas px-2 py-1.5">
                    <span className="text-xs font-semibold text-ink">{label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (section) updateSection(section.id, { visible: !visible });
                        else update("sections", [...theme.sections, { id: "sec-achievements", type, label: "Achievements", visible: true }]);
                      }}
                      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
                      title={visible ? "Visible" : "Hidden"}
                      className={cn(
                        "grid size-7 place-items-center border transition",
                        visible
                          ? "border-line text-ink-soft hover:border-ink hover:text-ink"
                          : "border-dashed border-line text-ink-faint hover:text-signal",
                      )}
                    >
                      {visible ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        <div className="min-w-0">
          <div className="sticky top-20">
            <div className="flex flex-wrap items-center justify-between gap-2 border border-b-0 border-line bg-paper px-3 py-2">
              <div className="flex items-center gap-2">
                <Palette size={14} className="text-electric" />
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                  Live preview
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom(0.82)}
                  className={cn(
                    "grid size-7 place-items-center border transition",
                    zoom < 1
                      ? "border-ink bg-ink text-canvas"
                      : "border-line bg-paper text-ink-faint hover:text-ink",
                  )}
                  aria-label="Fit preview to width"
                  title="Fit"
                >
                  <Monitor size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className={cn(
                    "grid size-7 place-items-center border transition",
                    zoom === 1
                      ? "border-ink bg-ink text-canvas"
                      : "border-line bg-paper text-ink-faint hover:text-ink",
                  )}
                  aria-label="Show preview at full size"
                  title="Full size"
                >
                  <Smartphone size={13} />
                </button>
                <LinkButton
                  to={`/u/${student.username}?preview=1`}
                  external
                  variant="outline"
                  size="sm"
                  className="ml-1"
                  iconRight={<ArrowUpRight size={12} />}
                >
                  Open
                </LinkButton>
              </div>
            </div>
            <div
              ref={previewRef}
              className="h-[calc(100dvh-13rem)] min-h-[32rem] overflow-auto border border-line bg-mist"
            >
              <div style={{ zoom }}>
                <PortfolioView student={student} theme={theme} projects={projects} />
              </div>
            </div>
            <p className="mt-2 text-[0.625rem] leading-relaxed text-ink-faint">
              Preview reflects unsaved changes. Save to publish the design to your real
              portfolio URL.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}