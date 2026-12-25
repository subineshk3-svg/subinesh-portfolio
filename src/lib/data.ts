import {
  DEFAULT_EDUCATION,
  DEFAULT_INTERESTS,
  DEFAULT_JOURNEY,
  DEFAULT_SKILLS,
  siteConfig,
} from "@/config/site.config";
import { createServerSupabaseClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type {
  EducationItem,
  InterestItem,
  JourneyMilestone,
  PortfolioData,
  Profile,
  Project,
  ResolvedSiteSettings,
  SectionVisibility,
  Skill,
} from "@/types/database";

const DEFAULT_PROFILE: Profile = {
  id: "default-profile",
  name: siteConfig.name,
  headline: siteConfig.headline,
  bio: siteConfig.aboutParagraphs.join("\n\n"),
  phone: siteConfig.phone,
  email: siteConfig.email,
  profile_image: siteConfig.profileImage,
  github_url: siteConfig.githubUrl,
  linkedin_url: siteConfig.linkedinUrl,
  instagram_url: siteConfig.instagramUrl,
  other_links: [...siteConfig.otherLinks],
};

export const DEFAULT_SITE_SETTINGS: ResolvedSiteSettings = {
  heroSubheadline: siteConfig.subheadline,
  heroIntro: siteConfig.heroIntro,
  aboutHeading: siteConfig.aboutHeading,
  aboutParagraphs: [...siteConfig.aboutParagraphs],
  philosophy: siteConfig.philosophy,
  interestsHeading: siteConfig.interestsHeading,
  contactHeading: siteConfig.contactHeading,
  contactDescription: siteConfig.contactDescription,
  accentBlue: siteConfig.theme.electricBlue,
  accentCyan: siteConfig.theme.neonCyan,
  heroModelGlbUrl: siteConfig.heroModelGlbUrl,
  sectionVisibility: { ...siteConfig.sectionVisibility },
};

function resolveSettingsRows(rows: Array<{ setting_key: string; setting_value: string }> | null): ResolvedSiteSettings {
  if (!rows || rows.length === 0) return DEFAULT_SITE_SETTINGS;

  const map = new Map(rows.map((r) => [r.setting_key, r.setting_value]));
  let sectionVisibility: SectionVisibility = { ...siteConfig.sectionVisibility };
  const rawVis = map.get("section_visibility");
  if (rawVis) {
    try {
      const parsed = JSON.parse(rawVis);
      sectionVisibility = { ...sectionVisibility, ...parsed };
    } catch {
      // keep defaults
    }
  }

  let aboutParagraphs: string[] = [...siteConfig.aboutParagraphs];
  const rawAbout = map.get("about_paragraphs");
  if (rawAbout) {
    const split = rawAbout
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (split.length > 0) aboutParagraphs = split;
  }

  return {
    heroSubheadline: map.get("hero_subheadline") || DEFAULT_SITE_SETTINGS.heroSubheadline,
    heroIntro: map.get("hero_intro") || DEFAULT_SITE_SETTINGS.heroIntro,
    aboutHeading: map.get("about_heading") || DEFAULT_SITE_SETTINGS.aboutHeading,
    aboutParagraphs,
    philosophy: map.get("philosophy") || DEFAULT_SITE_SETTINGS.philosophy,
    interestsHeading: map.get("interests_heading") || DEFAULT_SITE_SETTINGS.interestsHeading,
    contactHeading: map.get("contact_heading") || DEFAULT_SITE_SETTINGS.contactHeading,
    contactDescription: map.get("contact_description") || DEFAULT_SITE_SETTINGS.contactDescription,
    accentBlue: map.get("accent_blue") || DEFAULT_SITE_SETTINGS.accentBlue,
    accentCyan: map.get("accent_cyan") || DEFAULT_SITE_SETTINGS.accentCyan,
    heroModelGlbUrl: map.get("hero_model_glb_url") || DEFAULT_SITE_SETTINGS.heroModelGlbUrl,
    sectionVisibility,
  };
}

/**
 * Fetches all public portfolio data dynamically from Supabase.
 * - NEVER hardcodes fake projects: if Supabase is unconfigured or empty, projects is [].
 * - Falls back to centralized identity config for profile/skills/education/interests/journey
 *   only when Supabase is unconfigured or those tables are empty.
 */
export async function getPublicPortfolioData(): Promise<PortfolioData> {
  const configured = isSupabaseServerConfigured();
  if (!configured) {
    return {
      profile: DEFAULT_PROFILE,
      projects: [],
      skills: DEFAULT_SKILLS,
      education: DEFAULT_EDUCATION,
      journey: DEFAULT_JOURNEY,
      interests: DEFAULT_INTERESTS,
      settings: DEFAULT_SITE_SETTINGS,
      isSupabaseConfigured: false,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      profile: DEFAULT_PROFILE,
      projects: [],
      skills: DEFAULT_SKILLS,
      education: DEFAULT_EDUCATION,
      journey: DEFAULT_JOURNEY,
      interests: DEFAULT_INTERESTS,
      settings: DEFAULT_SITE_SETTINGS,
      isSupabaseConfigured: false,
    };
  }

  const [
    profileRes,
    projectsRes,
    skillsRes,
    educationRes,
    journeyRes,
    interestsRes,
    settingsRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("skills")
      .select("*")
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("education")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("journey")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("interests")
      .select("*")
      .eq("is_visible", true),
    supabase.from("site_settings").select("setting_key, setting_value"),
  ]);

  const profile: Profile = profileRes.data
    ? {
        ...DEFAULT_PROFILE,
        ...profileRes.data,
        profile_image: profileRes.data.profile_image || siteConfig.profileImage,
        other_links: Array.isArray(profileRes.data.other_links)
          ? profileRes.data.other_links
          : [],
      }
    : DEFAULT_PROFILE;

  const projects: Project[] = Array.isArray(projectsRes.data)
    ? projectsRes.data
    : [];

  const skills: Skill[] =
    skillsRes.data && skillsRes.data.length > 0 ? skillsRes.data : DEFAULT_SKILLS;

  const education: EducationItem[] =
    educationRes.data && educationRes.data.length > 0
      ? educationRes.data
      : DEFAULT_EDUCATION;

  const journey: JourneyMilestone[] =
    journeyRes.data && journeyRes.data.length > 0
      ? journeyRes.data
      : DEFAULT_JOURNEY;

  const interests: InterestItem[] =
    interestsRes.data && interestsRes.data.length > 0
      ? interestsRes.data
      : DEFAULT_INTERESTS;

  const settings = resolveSettingsRows(settingsRes.data ?? null);

  return {
    profile,
    projects,
    skills,
    education,
    journey,
    interests,
    settings,
    isSupabaseConfigured: true,
  };
}

export async function getPublishedProjectBySlug(slug: string): Promise<{
  project: Project | null;
  related: Project[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { project: null, related: [] };

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!project) return { project: null, related: [] };

  const { data: related } = await supabase
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .neq("id", project.id)
    .eq("category", project.category)
    .order("created_at", { ascending: false })
    .limit(3);

  return {
    project: project as Project,
    related: (related as Project[]) || [],
  };
}

export async function getPublishedProjects(): Promise<{
  projects: Project[];
  isSupabaseConfigured: boolean;
}> {
  const configured = isSupabaseServerConfigured();
  if (!configured) return { projects: [], isSupabaseConfigured: false };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { projects: [], isSupabaseConfigured: false };

  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  return {
    projects: (data as Project[]) || [],
    isSupabaseConfigured: true,
  };
}
