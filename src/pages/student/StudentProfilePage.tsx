import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Cake, Check, ExternalLink, Lock, RotateCcw, Save, UserRound } from "lucide-react";
import { Link } from "react-router";
import { DashboardHeader, MiniStatus, Panel } from "../../components/dashboard/ui";
import { Avatar } from "../../components/common/Avatar";
import { Button, LinkButton } from "../../components/common/Button";
import { Field, Input, Select, Textarea } from "../../components/common/Field";
import { ImageUpload } from "../../components/common/ImageUpload";
import { PageLoader } from "../../components/common/Spinner";
import { TagInput } from "../../components/common/TagInput";
import { useToast } from "../../components/common/Toast";
import { AREA_OF_INTEREST_SUGGESTIONS, MAX_AREAS_OF_INTEREST } from "../../config/taxonomy";
import { useAuth } from "../../context/AuthContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { useStudentProfile } from "../../hooks/useStudentProfile";
import { studentsApi } from "../../services/api";
import type { ProfilePrivacy } from "../../types";
import { calculateAge, defaultPrivacy, localDateInput, unique } from "../../utils/format";

const classes = ["X SIJA 1", "X SIJA 2"];
const socialLabels = ["Instagram", "LinkedIn", "GitHub", "Website"] as const;
const socialPlaceholders = {
  Instagram: "@username or instagram.com/username",
  LinkedIn: "linkedin.com/in/username",
  GitHub: "github.com/username",
  Website: "https://your-website.com",
};

interface ProfileForm {
  name: string;
  tagline: string;
  className: string;
  areasOfInterest: string[];
  location: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  facebook: string;
  line: string;
  telegram: string;
  bio: string;
  avatar: string;
  privacy: ProfilePrivacy;
  socials: Record<(typeof socialLabels)[number], string>;
}

function formFromStudent(student: {
  name: string;
  tagline: string;
  className: string;
  areasOfInterest: string[];
  location: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  facebook?: string;
  line?: string;
  telegram?: string;
  bio: string;
  avatar: string;
  privacy?: ProfilePrivacy;
  socials: Array<{ label: string; url: string }>;
}): ProfileForm {
  const socials = Object.fromEntries(socialLabels.map((label) => [label, ""])) as ProfileForm["socials"];
  student.socials.forEach((social) => {
    if (socialLabels.includes(social.label as (typeof socialLabels)[number])) {
      socials[social.label as (typeof socialLabels)[number]] = social.url;
    }
  });
  return {
    name: student.name,
    tagline: student.tagline,
    className: student.className,
    areasOfInterest: student.areasOfInterest,
    location: student.location,
    email: student.email,
    phone: student.phone ?? "",
    dateOfBirth: student.dateOfBirth ?? "",
    facebook: student.facebook ?? "",
    line: student.line ?? "",
    telegram: student.telegram ?? "",
    bio: student.bio,
    avatar: student.avatar,
    privacy: { ...defaultPrivacy, ...student.privacy },
    socials,
  };
}

export function StudentProfilePage() {
  useDocumentTitle("Edit profile");
  const { user, updateUser } = useAuth();
  const { student, loading } = useStudentProfile(user?.username);
  const { toast } = useToast();
  const [form, setForm] = useState<ProfileForm | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (student) setForm(formFromStudent(student));
  }, [student]);

  if (loading || !student || !form) return <PageLoader label="Loading profile" />;

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  const togglePrivacy = (key: keyof ProfilePrivacy) => {
    setForm((current) =>
      current
        ? {
            ...current,
            privacy: { ...current.privacy, [key]: !current.privacy[key] },
          }
        : current,
    );
  };

  const age = calculateAge(form.dateOfBirth);

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    setError("");
    if (!form.name.trim() || !form.tagline.trim() || !form.bio.trim()) {
      setError("Name, tagline, and about text are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid contact email.");
      return;
    }
    if (form.phone.trim() && !/^[+()0-9\s-]{7,20}$/.test(form.phone.trim())) {
      setError("Enter a valid phone number, or leave it blank.");
      return;
    }
    if (form.dateOfBirth && calculateAge(form.dateOfBirth) === null) {
      setError("Enter a valid date of birth that is not in the future.");
      return;
    }

    const socials = socialLabels
      .filter((label) => form.socials[label].trim())
      .map((label) => ({ label, url: form.socials[label].trim() }));

    setSaving(true);
    try {
      await studentsApi.update(student.username, {
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        className: form.className,
        areasOfInterest: unique(form.areasOfInterest).slice(0, MAX_AREAS_OF_INTEREST),
        location: form.location.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth,
        facebook: form.facebook.trim(),
        line: form.line.trim(),
        telegram: form.telegram.trim(),
        bio: form.bio.trim(),
        avatar: form.avatar,
        privacy: form.privacy,
        socials,
      });
      updateUser({ name: form.name.trim(), email: form.email.trim() });
      toast({
        title: "Profile saved",
        message: "Your public profile has been updated.",
        tone: "success",
      });
    } catch (saveError) {
      toast({
        title: "Could not save profile",
        message: saveError instanceof Error ? saveError.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setForm(formFromStudent(student));
    setError("");
    toast({ title: "Changes discarded", tone: "info" });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="Profile"
        title="Make the introduction count."
        description="This is the first thing visitors read. Keep it specific, human, and true to the work."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={reset} iconLeft={<RotateCcw size={13} />}>
              Reset
            </Button>
            <Button size="sm" onClick={() => void save()} loading={saving} iconLeft={<Save size={13} />}>
              Save profile
            </Button>
          </>
        }
      />

      <form onSubmit={save} className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Panel title="Public identity" description="Shown on your portfolio and directory card.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="profile-name" required>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) => set("name", event.target.value)}
                />
              </Field>
              <Field
                label="Areas of interest"
                htmlFor="profile-areas"
                hint={`Up to ${MAX_AREAS_OF_INTEREST}`}
                className="sm:col-span-2"
              >
                <TagInput
                  id="profile-areas"
                  label="Areas of interest"
                  value={form.areasOfInterest}
                  onChange={(next) => set("areasOfInterest", next)}
                  suggestions={AREA_OF_INTEREST_SUGGESTIONS}
                  max={MAX_AREAS_OF_INTEREST}
                  placeholder="Type an area and press Enter"
                  hint="Choose a suggestion or add your own."
                />
              </Field>
              <Field label="Tagline" htmlFor="profile-tagline" required className="sm:col-span-2" hint="One clear sentence">
                <Input
                  id="profile-tagline"
                  value={form.tagline}
                  onChange={(event) => set("tagline", event.target.value)}
                  placeholder="What do you do, in your own words?"
                />
              </Field>
              <Field label="Class" htmlFor="profile-class">
                <Select
                  id="profile-class"
                  value={form.className}
                  onChange={(event) => set("className", event.target.value)}
                >
                  {classes.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Location" htmlFor="profile-location">
                <Input
                  id="profile-location"
                  value={form.location}
                  onChange={(event) => set("location", event.target.value)}
                />
              </Field>
              <Field label="Contact email" htmlFor="profile-email" required>
                <Input
                  id="profile-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => set("email", event.target.value)}
                />
              </Field>
              <Field
                label="Phone number"
                htmlFor="profile-phone"
                hint="Optional · private by default"
              >
                <Input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  placeholder="+62 812 3456 7890"
                />
              </Field>
              <Field
                label="Date of birth"
                htmlFor="profile-dob"
                hint={age !== null ? `${age} years old` : "Used to calculate your age"}
                className="sm:col-span-2"
              >
                <Input
                  id="profile-dob"
                  type="date"
                  value={form.dateOfBirth}
                  max={localDateInput()}
                  onChange={(event) => set("dateOfBirth", event.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <ImageUpload
                  bucket="avatars"
              label="Profile photo"
                  value={form.avatar}
                  onChange={(value) => set("avatar", value)}
                  size="lg"
                  hint="Use a square portrait, at least 600×600. No cropping is applied."
                />
              </div>
            </div>
          </Panel>

          <Panel title="About you" description="Your personality, approach, and what you care about.">
            <div className="space-y-5">
              <Field
                label="About"
                htmlFor="profile-bio"
                required
                hint={`${form.bio.length} characters`}
              >
                <Textarea
                  id="profile-bio"
                  value={form.bio}
                  onChange={(event) => set("bio", event.target.value)}
                  rows={6}
                  placeholder="Write a short introduction in the first person."
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Links"
            description="Optional, but useful for recruiters who want to see more. Handles or full URLs both work."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Facebook" htmlFor="profile-facebook" hint="Handle or URL">
                <Input
                  id="profile-facebook"
                  value={form.facebook}
                  onChange={(event) => set("facebook", event.target.value)}
                  placeholder="facebook.com/username"
                />
              </Field>
              <Field label="LINE" htmlFor="profile-line" hint="ID or URL">
                <Input
                  id="profile-line"
                  value={form.line}
                  onChange={(event) => set("line", event.target.value)}
                  placeholder="line ID"
                />
              </Field>
              <Field label="Telegram" htmlFor="profile-telegram" hint="Username or URL">
                <Input
                  id="profile-telegram"
                  value={form.telegram}
                  onChange={(event) => set("telegram", event.target.value)}
                  placeholder="@username"
                />
              </Field>
            </div>
            <div className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
              {socialLabels.map((label) => (
                <Field key={label} label={label} htmlFor={`profile-social-${label}`}>
                  <Input
                    id={`profile-social-${label}`}
                    value={form.socials[label]}
                    onChange={(event) =>
                      set("socials", { ...form.socials, [label]: event.target.value })
                    }
                    placeholder={socialPlaceholders[label]}
                  />
                </Field>
              ))}
            </div>
          </Panel>

          <Panel
            title="Privacy controls"
            description="Choose what visitors can see on your public portfolio."
          >
            <div>
              {(
                [
                  ["phone", "Phone number", "Show your phone number in the contact section."],
                  [
                    "dateOfBirth",
                    "Age from date of birth",
                    "Show your calculated age. Your full birth date is never published.",
                  ],
                  ["email", "Email address", "Show your contact email and email links."],
                  ["location", "Location", "Show your city and location label."],
                  ["socials", "Social profiles", "Show Facebook, LINE, Telegram, and other links."],
                ] as Array<[keyof ProfilePrivacy, string, string]>
              ).map(([key, label, description]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-start justify-between gap-5 border-b border-line py-3.5 last:border-b-0"
                >
                  <span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Lock size={12} className="text-ink-faint" /> {label}
                    </span>
                    <span className="mt-1 block text-[0.6875rem] leading-relaxed text-ink-faint">
                      {description}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                    {form.privacy[key] ? "Public" : "Private"}
                    <input
                      type="checkbox"
                      checked={form.privacy[key]}
                      onChange={() => togglePrivacy(key)}
                      className="size-4 accent-electric"
                      aria-label={`Make ${label.toLowerCase()} public`}
                    />
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 text-[0.6875rem] leading-relaxed text-ink-faint">
              <Cake size={13} className="mt-0.5 shrink-0 text-electric" />
              Age is calculated from your date of birth every time the portfolio is opened.
            </p>
          </Panel>

          {error && (
            <p className="border border-signal/20 bg-signal/5 px-4 py-3 text-xs font-medium text-signal" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper px-5 py-4">
            <p className="text-xs text-ink-faint">
              Changes appear on your public page immediately after saving.
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={reset}>
                Discard
              </Button>
              <Button type="submit" size="sm" loading={saving} iconLeft={<Check size={14} />}>
                Save changes
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Panel title="Live preview" action={<MiniStatus tone="green">Saved</MiniStatus>}>
            <div className="flex flex-col items-center text-center">
              <Avatar
                src={form.avatar}
                name={form.name || student.name}
                className="size-24"
              />
              <p className="mt-4 text-lg font-bold tracking-[-0.03em] text-ink">
                {form.name || "Your name"}
              </p>
              <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
                {form.areasOfInterest.join(" · ") || "No areas listed"}
              </p>
              {form.privacy.dateOfBirth && age !== null && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-ink-soft">
                  <Cake size={12} className="text-electric" /> {age} years old
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                {form.tagline || "Your tagline will appear here."}
              </p>
              <div className="mt-5 flex w-full flex-col gap-2">
                <LinkButton
                  to={`/u/${student.username}?preview=1`}
                  external
                  size="sm"
                  variant="outline"
                  iconRight={<ExternalLink size={12} />}
                >
                  Open public profile
                </LinkButton>
                <Link
                  to="/dashboard/skills"
                  className="inline-flex h-8 items-center justify-center gap-1.5 text-[0.6875rem] font-semibold text-ink-soft transition hover:text-electric"
                >
                  Manage skills <ArrowUpRight size={12} />
                </Link>
              </div>
            </div>
          </Panel>

          <Panel title="Profile tips">
            <ul className="space-y-3">
              {[
                "Lead with what you do, not what you want to be.",
                "Mention one specific interest that makes you memorable.",
                "Use a clear photo with a simple background.",
                "Keep links current — recruiters actually click them.",
              ].map((tip) => (
                <li key={tip} className="flex gap-2.5 text-xs leading-relaxed text-ink-soft">
                  <UserRound size={13} className="mt-0.5 shrink-0 text-electric" />
                  {tip}
                </li>
              ))}
            </ul>
          </Panel>

          <div className="border border-dashed border-line px-4 py-3 text-[0.6875rem] leading-relaxed text-ink-faint">
            Profile updates are saved through the mock API and persist in your browser. The
            same fields map directly to <code>PATCH /students/:username</code> when the backend
            is connected.
          </div>
        </div>
      </form>
    </div>
  );
}
