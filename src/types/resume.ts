import { z } from "zod";

export const ResumeSchema = z.object({
  personalInfo: z.object({
    fullName: z.string(),
    title: z.string().optional(),
    email: z.string().email(),
    phone: z.string(),
    location: z.string(),
    website: z.string().optional(),
    linkedin: z.string().optional(),
    github: z.string().optional(),
  }),
  summary: z.string(),
  experience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      location: z.string(),
      startDate: z.string(),
      endDate: z.string(),
      description: z.array(z.string()),
      techStack: z.array(z.string()).optional(),
    })
  ),
  projects: z.array(
    z.object({
      name: z.string(),
      role: z.string().optional(),
      date: z.string(),
      description: z.array(z.string()),
      techStack: z.array(z.string()).optional(),
    })
  ).optional(),
  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      location: z.string(),
      graduationDate: z.string(),
      gpa: z.string().optional(),
    })
  ),
  skillsCategories: z.record(z.string(), z.array(z.string())).optional(),
  skills: z.array(z.string()),
});

export type ResumeData = z.infer<typeof ResumeSchema>;

export interface StrategyLog {
  analysis: string;
  keywordsIdentified: string[];
  changesMade: {
    section: string;
    reasoning: string;
  }[];
}

export interface AIResponse {
  rewrittenResume: ResumeData;
  strategyLog: StrategyLog;
}
