import { z } from "zod";

const trimmedString = (min = 1, max?: number) => {
  let schema = z.string().trim().min(min);
  if (max) {
    schema = schema.max(max);
  }
  return schema;
};

export const signupSchema = z.object({
  name: trimmedString(2, 80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  role: z.enum(["ADMIN", "MEMBER"]).optional().default("MEMBER"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const projectSchema = z.object({
  name: trimmedString(3, 120),
  description: z.string().trim().max(500).optional().default(""),
  color: z.enum(["sky", "violet", "amber", "emerald", "rose", "slate"]).default("sky"),
});

export const projectMemberSchema = z.object({
  email: z.string().trim().email(),
});

export const taskCreateSchema = z.object({
  title: trimmedString(3, 140),
  description: z.string().trim().max(1000).optional().default(""),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().trim().optional().default(""),
  assigneeEmail: z.string().trim().email().optional().or(z.literal("")),
});

export const taskUpdateSchema = z.object({
  title: trimmedString(3, 140).optional(),
  description: z.string().trim().max(1000).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
  dueDate: z.string().trim().optional().nullable(),
  assigneeEmail: z.string().trim().email().optional().or(z.literal("")),
});

export const taskStatusSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]),
});

export function optionalDateValue(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}