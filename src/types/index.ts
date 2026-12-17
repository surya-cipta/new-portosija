export type Role = "student" | "admin";

/**
 * Project categories are free-form. The suggestions live in
 * `src/config/taxonomy.ts`; anything a student types is valid.
 */
export type ProjectCategory = string;

/** A student's areas of interest. Also free-form, at most three. */
export type AreaOfInterest = string;

export type ProjectVisualKind =
  | "dashboard"
  | "mobile"
  | "brand"
  | "network"
  | "database"
  | "film";

export type SectionType =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "achievements"
  | "contact";

export type PortfolioTemplate = "editorial" | "minimal" | "bold";
export type PortfolioFont = "sans" | "serif" | "mono";

export interface SocialLink {
  label: string;
  url: string;
}

export interface ProfilePrivacy {
  phone: boolean;
  dateOfBirth: boolean;
  email: boolean;
  location: boolean;
  socials: boolean;
}

export type ExperienceAttachmentType = "image" | "certificate" | "document" | "link";

export interface ExperienceAttachment {
  id: string;
  label: string;
  url: string;
  type: ExperienceAttachmentType;
}

export interface EducationEntry {
  id: string;
  school: string;
  program: string;
  period: string;
  description?: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
  attachments?: ExperienceAttachment[];
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  date: string;
  organization: string;
  /** Uploaded proof image stored as a data URL. */
  image?: string;
  /** External proof link. The label is optional. */
  proof?: { label?: string; url: string };
}

export interface PortfolioSection {
  id: string;
  type: SectionType;
  label: string;
  visible: boolean;
}

export interface PortfolioTheme {
  template: PortfolioTemplate;
  background: string;
  text: string;
  accent: string;
  font: PortfolioFont;
  heading: string;
  intro: string;
  sections: PortfolioSection[];
}

export interface Student {
  id: string;
  username: string;
  name: string;
  className: string;
  cohort: string;
  tagline: string;
  bio: string;
  avatar: string;
  /** Replaces the old single `specialization` value. Max three, free-form. */
  areasOfInterest: string[];
  skills: string[];
  /** Optional portfolio interests, separate from the directory areas of interest. */
  interests?: string[];
  tools?: string[];
  languages?: string[];
  location: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  facebook?: string;
  line?: string;
  telegram?: string;
  privacy?: ProfilePrivacy;
  socials: SocialLink[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  achievements: AchievementEntry[];
  featuredProjectIds: string[];
  published: boolean;
  verified: boolean;
  theme: PortfolioTheme;
}

export interface ProjectCreator {
  id: string;
  username: string;
  name: string;
  avatar: string;
  areasOfInterest: string[];
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  excerpt: string;
  description: string;
  tech: string[];
  creatorIds: string[];
  /** Public creator summaries resolved by the API layer. */
  creators?: ProjectCreator[];
  teamName?: string;
  year: string;
  role: string;
  timeline: string;
  contribution: string;
  links: SocialLink[];
  featured: boolean;
  accent: string;
  /** Uploads. `images[0]` is the cover, the rest form the gallery. Max 8. */
  images?: string[];
  /** Optional fallback illustration used when no cover image was uploaded. */
  visual?: string;
  /** @deprecated Legacy illustration gallery. */
  gallery?: ProjectVisualKind[];
  status: "published" | "draft";
  updatedAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  username: string;
}

export interface LoginResult {
  token: string;
  user: SessionUser;
}

export interface Invitation {
  id: string;
  code: string;
  email: string;
  status: "active" | "used" | "revoked";
  createdAt: string;
  usedBy?: string;
}

export type ReportStatus = "open" | "resolved" | "dismissed";

export interface Report {
  id: string;
  targetType: "portfolio" | "project";
  targetName: string;
  targetUrl: string;
  reason: string;
  details: string;
  reporter: string;
  createdAt: string;
  status: ReportStatus;
}

export interface AdminStats {
  totalStudents: number;
  publishedPortfolios: number;
  totalProjects: number;
  openReports: number;
  activeInvitations: number;
  featuredProjects: number;
}

export interface StudentFilters {
  query?: string;
  /** Matches any of the given areas of interest. */
  areas?: string[];
  skill?: string;
  sort?: "name" | "featured" | "area";
}

export interface ProjectFilters {
  query?: string;
  category?: string;
  sort?: "newest" | "title";
}

export type LikeTargetType = "portfolio" | "project";

export interface LikeEntry {
  id: string;
  itemType: LikeTargetType;
  itemId: string;
  userId: string;
  createdAt: string;
}

export interface LikeSummary {
  portfolio: number;
  projects: Record<string, number>;
  likedPortfolio: boolean;
  likedProjects: string[];
}

export interface LeaderboardEntry {
  rank: number;
  studentId: string;
  username: string;
  name: string;
  avatar: string;
  areas: string[];
  portfolioLikes: number;
  projectLikes: number;
  totalLikes: number;
}

export interface ApiErrorShape {
  message: string;
  field?: string;
}
