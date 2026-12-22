import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const optionalLine = (max: number) => z.string().trim().max(max);
const bodyText = z.string().trim().max(2500);
const listOf = (max: number) => z.array(z.string().trim().min(1).max(120)).max(max);

export const factSchema = z.object({
  label: text(40),
  value: text(120),
});

export const principleSchema = z.object({
  title: text(80),
  text: text(400),
});

export const projectSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: text(80).min(1, "Project title is required"),
  subtitle: text(100),
  year: text(12),
  category: text(60),
  summary: text(600),
  stack: listOf(12),
  coverImage: optionalLine(500),
  accent: text(20),
  liveUrl: optionalLine(500),
  sourceUrl: optionalLine(500),
});

export const experienceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  role: text(80).min(1, "Role is required"),
  company: text(100),
  period: text(40),
  location: text(60),
  summary: text(700),
  highlights: listOf(10),
  stack: listOf(16),
});

export const skillGroupSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: text(60).min(1, "Group title is required"),
  items: listOf(24),
});

export const socialSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: text(40).min(1, "Label is required"),
  url: optionalLine(500),
});

export const siteContentSchema = z.object({
  meta: z.object({
    name: text(80).min(1, "Name is required"),
    role: text(80).min(1, "Role is required"),
    experience: text(40),
    stackTag: text(60),
  }),
  hero: z.object({
    eyebrow: text(100),
    headline: text(80).min(1, "Headline is required"),
    headlineAccent: text(80),
    summary: bodyText,
    availability: text(100),
    resumeUrl: optionalLine(500),
  }),
  work: z.object({
    heading: text(120),
    headingAccent: text(80),
    intro: text(500),
  }),
  about: z.object({
    heading: text(140),
    headingAccent: text(80),
    body: z.array(bodyText).max(8),
    portrait: optionalLine(500),
    facts: z.array(factSchema).max(8),
    principles: z.array(principleSchema).max(6),
  }),
  experienceSection: z.object({
    heading: text(140),
    headingAccent: text(80),
    intro: text(500),
  }),
  experience: z.array(experienceSchema).max(10),
  skills: z.array(skillGroupSchema).max(8),
  projects: z.array(projectSchema).max(12),
  contact: z.object({
    heading: text(100),
    headingAccent: text(60),
    body: text(600),
    email: z.string().trim().email("Enter a valid email address").max(160),
    socials: z.array(socialSchema).max(8),
  }),
});

export const messageInputSchema = z.object({
  name: z.string().trim().min(2, "Please add your name").max(80),
  email: z.string().trim().email("Please add a valid email").max(160),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(3000),
  website: z.string().max(200).optional(), // honeypot — humans never fill this
});

export const storedMessageSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  message: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
});

export type Fact = z.infer<typeof factSchema>;
export type Principle = z.infer<typeof principleSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type Social = z.infer<typeof socialSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;
export type StoredMessage = z.infer<typeof storedMessageSchema>;
