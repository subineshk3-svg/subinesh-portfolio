export interface Profile {
  id: string;
  name: string;
  headline: string;
  bio: string;
  phone: string;
  email: string;
  profile_image: string;
  github_url: string;
  linkedin_url: string;
  instagram_url: string;
  other_links?: Array<{ label: string; url: string }>;
  updated_at?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  problem_statement: string;
  solution: string;
  technologies: string[];
  category: string;
  cover_image: string;
  screenshots: string[];
  github_url: string;
  demo_url: string;
  video_url: string;
  status: string;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  description: string;
  display_order: number;
  is_visible: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  description: string;
  start_date: string;
  end_date: string;
  display_order: number;
}

export interface JourneyMilestone {
  id: string;
  title: string;
  description: string;
  date: string;
  display_order: number;
}

export interface InterestItem {
  id: string;
  title: string;
  description: string;
  category: string;
  is_visible: boolean;
}

export interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: string;
  updated_at: string;
}

export interface SectionVisibility {
  hero: boolean;
  about: boolean;
  skills: boolean;
  projects: boolean;
  education: boolean;
  interests: boolean;
  journey: boolean;
  contact: boolean;
}

export interface ResolvedSiteSettings {
  heroSubheadline: string;
  heroIntro: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  philosophy: string;
  interestsHeading: string;
  contactHeading: string;
  contactDescription: string;
  accentBlue: string;
  accentCyan: string;
  heroModelGlbUrl: string;
  sectionVisibility: SectionVisibility;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  education: EducationItem[];
  journey: JourneyMilestone[];
  interests: InterestItem[];
  settings: ResolvedSiteSettings;
  isSupabaseConfigured: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}
