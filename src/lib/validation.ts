import { z } from "zod";
import { PROJECT_CATEGORIES, PROJECT_STATUSES, SKILL_CATEGORIES } from "@/config/site.config";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http://, https://, or relative / URL" }
  );

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens only"),
  short_description: z.string().trim().min(5, "Short description is required").max(400),
  full_description: z.string().trim().max(20000).default(""),
  problem_statement: z.string().trim().max(10000).default(""),
  solution: z.string().trim().max(10000).default(""),
  technologies: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  category: z.enum(PROJECT_CATEGORIES).or(z.string().trim().min(1).max(80)),
  cover_image: optionalUrlSchema.default(""),
  screenshots: z.array(optionalUrlSchema).max(20).default([]),
  github_url: optionalUrlSchema.default(""),
  demo_url: optionalUrlSchema.default(""),
  video_url: optionalUrlSchema.default(""),
  status: z.enum(PROJECT_STATUSES).or(z.string().trim().min(1).max(40)).default("In Progress"),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  created_at: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  headline: z.string().trim().min(2, "Headline is required").max(200),
  bio: z.string().trim().max(4000).default(""),
  phone: z.string().trim().max(40).default(""),
  email: z
    .string()
    .trim()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Enter a valid email address or leave blank",
    })
    .default(""),
  profile_image: optionalUrlSchema.default(""),
  github_url: optionalUrlSchema.default(""),
  linkedin_url: optionalUrlSchema.default(""),
  instagram_url: optionalUrlSchema.default(""),
  other_links: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        url: optionalUrlSchema,
      })
    )
    .max(10)
    .optional(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(80),
  category: z.enum(SKILL_CATEGORIES).or(z.string().trim().min(1).max(100)),
  description: z.string().trim().max(500).default(""),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
  is_visible: z.boolean().default(true),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2, "Institution is required").max(180),
  qualification: z.string().trim().min(2, "Qualification is required").max(180),
  description: z.string().trim().max(2000).default(""),
  start_date: z.string().trim().max(40).default(""),
  end_date: z.string().trim().max(40).default(""),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const journeySchema = z.object({
  title: z.string().trim().min(2, "Milestone title is required").max(140),
  description: z.string().trim().max(2000).default(""),
  date: z.string().trim().max(60).default(""),
  display_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const interestSchema = z.object({
  title: z.string().trim().min(2, "Interest title is required").max(120),
  description: z.string().trim().max(600).default(""),
  category: z.string().trim().max(80).default("General"),
  is_visible: z.boolean().default(true),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(2, "Please enter a subject").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  // Honeypot anti-spam field
  website: z.string().max(0).optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type SkillInput = z.infer<typeof skillSchema>;
export type EducationInput = z.infer<typeof educationSchema>;
export type JourneyInput = z.infer<typeof journeySchema>;
export type InterestInput = z.infer<typeof interestSchema>;
export type ContactFormInput = z.infer<typeof contactFormSchema>;
