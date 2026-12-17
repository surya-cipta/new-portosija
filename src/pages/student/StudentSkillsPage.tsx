import { useEffect, useState } from "react";
import { ArrowUpRight, Code2, Lightbulb, Plus, Save, Wrench, X } from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, Panel, StatCard } from "../../components/dashboard/ui";
import { Button } from "../../components/common/Button";
import { TagInput } from "../../components/common/TagInput";
import { Field, Input } from "../../components/common/Field";
import { PageLoader } from "../../components/common/Spinner";
import { useToast } from "../../components/common/Toast";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { studentsApi } from "../../services/api";

const skillSuggestions = [
  "Figma",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Flutter",
  "Kotlin",
  "PostgreSQL",
  "MySQL",
  "Cisco",
  "Linux",
  "Networking",
  "UI/UX Design",
  "Motion Design",
  "After Effects",
  "Photography",
  "Data Analysis",
  "Python",
];

const toolSuggestions = [
  "VS Code",
  "Git",
  "Figma",
  "Docker",
  "Postman",
  "Android Studio",
  "Cisco Packet Tracer",
  "Wireshark",
  "MySQL Workbench",
  "Adobe Premiere",
];

const languageSuggestions = [
  "TypeScript",
  "JavaScript",
  "Python",
  "PHP",
  "SQL",
  "Kotlin",
  "Dart",
  "Go",
  "Bash",
  "HTML",
  "CSS",
];

export function StudentSkillsPage() {
  useDocumentTitle("Skills & interests");
  const { user } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [tools, setTools] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [toolInput, setToolInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (student) {
      setSkills(student.skills);
      setInterests(student.interests ?? []);
      setTools(student.tools ?? []);
      setLanguages(student.languages ?? []);
    }
  }, [student]);

  if (loading || !student) return <PageLoader label="Loading skills" />;

  const addSkill = (value: string) => {
    const next = value.trim();
    if (!next) return;
    if (skills.some((skill) => skill.toLowerCase() === next.toLowerCase())) {
      toast({ title: "Skill already added", tone: "info" });
      return;
    }
    setSkills((current) => [...current, next]);
    setSkillInput("");
  };

  const addTool = (value: string) => {
    const next = value.trim();
    if (!next) return;
    if (tools.some((tool) => tool.toLowerCase() === next.toLowerCase())) {
      toast({ title: "Tool already added", tone: "info" });
      return;
    }
    setTools((current) => [...current, next]);
    setToolInput("");
  };

  const addLanguage = (value: string) => {
    const next = value.trim();
    if (!next) return;
    if (languages.some((language) => language.toLowerCase() === next.toLowerCase())) {
      toast({ title: "Language already added", tone: "info" });
      return;
    }
    setLanguages((current) => [...current, next]);
    setLanguageInput("");
  };

  const save = async () => {
    if (skills.length === 0) {
      toast({
        title: "Add at least one skill",
        message: "Skills help recruiters find you in the directory.",
        tone: "error",
      });
      return;
    }
    setSaving(true);
    try {
      await studentsApi.update(student.username, { skills, interests, tools, languages });
      toast({
        title: "Skills saved",
        message: "Your skills, interests, tools, and languages were saved.",
        tone: "success",
      });
    } catch (saveError) {
      toast({
        title: "Could not save skills",
        message: saveError instanceof Error ? saveError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const availableSkills = skillSuggestions.filter(
    (suggestion) => !skills.some((skill) => skill.toLowerCase() === suggestion.toLowerCase()),
  );
  const availableTools = toolSuggestions.filter(
    (suggestion) => !tools.some((tool) => tool.toLowerCase() === suggestion.toLowerCase()),
  );
  const availableLanguages = languageSuggestions.filter(
    (suggestion) => !languages.some((language) => language.toLowerCase() === suggestion.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Portfolio content"
        title="Show what you can do."
        description="Manage your skills, interests, tools, and programming languages. The directory filters by skills."
        actions={
          <Button size="sm" onClick={() => void save()} loading={saving} iconLeft={<Save size={13} />}>
            Save changes
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Skills"
          value={skills.length}
          meta="What you can do"
          icon={<Lightbulb size={14} />}
        />
        <StatCard label="Tools" value={tools.length} meta="Apps and equipment" icon={<Wrench size={14} />} />
        <StatCard
          label="Languages"
          value={languages.length}
          meta="Programming languages"
          accent
          icon={<Code2 size={14} />}
        />
      </div>

      <Panel title="Interests" description="Add topics you enjoy exploring. Directory areas of interest remain in Edit Profile.">
        <TagInput
          label="Interests"
          value={interests}
          onChange={setInterests}
          placeholder="e.g. Game design"
          hint="Type an interest and press Enter to add it."
          suggestions={["Game design", "Accessibility", "Cybersecurity", "Digital illustration"]}
        />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Skills"
          description="Order them the way you would introduce yourself."
          action={
            <Link
              to={`/u/${student.username}?preview=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-dark"
            >
              Preview <ArrowUpRight size={12} />
            </Link>
          }
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              addSkill(skillInput);
            }}
            className="flex gap-2"
          >
            <Input
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              placeholder="Add a skill"
              aria-label="Add a skill"
            />
            <Button type="submit" variant="outline" className="shrink-0" iconLeft={<Plus size={14} />}>
              Add
            </Button>
          </form>

          {skills.length === 0 ? (
            <p className="mt-4 text-xs text-ink-faint">No skills added yet.</p>
          ) : (
            <ul className="mt-5 border-t border-line">
              {skills.map((skill, index) => (
                <li
                  key={skill}
                  className="group flex items-center justify-between gap-3 border-b border-line py-3"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[0.5625rem] text-electric-dark">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-semibold text-ink">{skill}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSkills((current) => current.filter((item) => item !== skill))}
                    className="grid size-7 place-items-center text-ink-faint transition hover:bg-signal/5 hover:text-signal"
                    aria-label={`Remove ${skill}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {availableSkills.length > 0 && (
            <div className="mt-6">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                Suggestions
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {availableSkills.slice(0, 10).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => addSkill(suggestion)}
                    className="inline-flex items-center gap-1 border border-line bg-canvas px-2.5 py-1.5 text-[0.6875rem] font-medium text-ink-soft transition hover:border-electric hover:text-electric"
                  >
                    <Plus size={11} /> {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <div className="space-y-6 xl:col-span-5">
          <Panel title="Tools" description="Apps, equipment, and platforms you actually use.">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                addTool(toolInput);
              }}
              className="flex gap-2"
            >
              <Input
                value={toolInput}
                onChange={(event) => setToolInput(event.target.value)}
                placeholder="Add a tool"
                aria-label="Add a tool"
              />
              <Button type="submit" variant="outline" className="shrink-0" iconLeft={<Plus size={14} />}>
                Add
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {tools.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-1.5 border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                >
                  {tool}
                  <button
                    type="button"
                    onClick={() => setTools((current) => current.filter((item) => item !== tool))}
                    className="text-ink-faint transition hover:text-signal"
                    aria-label={`Remove ${tool}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {tools.length === 0 && <p className="text-xs text-ink-faint">No tools added yet.</p>}
            </div>
            {availableTools.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {availableTools.slice(0, 6).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addTool(suggestion)}
                      className="border border-dashed border-line px-2 py-1 text-[0.625rem] text-ink-soft transition hover:border-electric hover:text-electric"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Panel>

          <Panel
            title="Programming languages"
            description="Languages you write, not human languages."
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                addLanguage(languageInput);
              }}
              className="flex gap-2"
            >
              <Input
                value={languageInput}
                onChange={(event) => setLanguageInput(event.target.value)}
                placeholder="Add a language"
                aria-label="Add a programming language"
              />
              <Button type="submit" variant="outline" className="shrink-0" iconLeft={<Plus size={14} />}>
                Add
              </Button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {languages.map((language) => (
                <span
                  key={language}
                  className="inline-flex items-center gap-1.5 border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink"
                >
                  {language}
                  <button
                    type="button"
                    onClick={() =>
                      setLanguages((current) => current.filter((item) => item !== language))
                    }
                    className="text-ink-faint transition hover:text-signal"
                    aria-label={`Remove ${language}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {languages.length === 0 && (
                <p className="text-xs text-ink-faint">No programming languages added yet.</p>
              )}
            </div>
            {availableLanguages.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {availableLanguages.slice(0, 8).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => addLanguage(suggestion)}
                      className="border border-dashed border-line px-2 py-1 text-[0.625rem] text-ink-soft transition hover:border-electric hover:text-electric"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Panel>

          <Field label="Quick tip" htmlFor="skills-tip">
            <div
              id="skills-tip"
              className="border border-electric/15 bg-electric/5 p-4 text-xs leading-relaxed text-ink-soft"
            >
              Prefer a focused list over a long list. “React, TypeScript, design systems” reads
              stronger than twenty vague tools. You can reorder skills by removing and adding
              them.
            </div>
          </Field>

          <div className="flex justify-end">
            <Button onClick={() => void save()} loading={saving} iconLeft={<Save size={14} />}>
              Save skills
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
