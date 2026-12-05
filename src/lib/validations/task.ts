
import { z } from "zod";

export const taskStatusSchema = z.enum(
  ["Todo", "In Progress", "Completed"],
  { message: "Invalid task status." }
);

export const taskPrioritySchema = z.enum(
  ["Low", "Medium", "High"],
  { message: "Invalid task priority." }
);

const titleSchema = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(200, "Title cannot exceed 200 characters.");

const descriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description cannot exceed 5000 characters.")
  .default("");

const dueDateSchema = z
  .union([
    z.string().datetime({ message: "Invalid due date." }),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((value) =>
    !value ? undefined : new Date(value)
  )
  .refine(
    (value) => value === undefined || !Number.isNaN(value.getTime()),
    "Invalid due date."
  );

export const createTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  status: taskStatusSchema.optional().default("Todo"),
  priority: taskPrioritySchema.optional().default("Medium"),
  dueDate: dueDateSchema,
});

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: z.string().trim().max(
      5000,
      "Description cannot exceed 5000 characters."
    ).optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: dueDateSchema,
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided."
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
