
import { z } from "zod";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import Task, { type IAttachment } from "@/models/Task";

const attachmentSchema = z.object({
  name: z.string().trim().min(1).max(255),
  url: z.string().url().refine((value) => {
    return new URL(value).protocol === "https:";
  }),
  key: z.string().trim().min(1).max(500),
  size: z.number().int().positive().max(4 * 1024 * 1024),
  type: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
    "text/plain",
  ]),
});

export async function saveTaskAttachment(
  taskId: string,
  userId: string,
  file: unknown
): Promise<IAttachment | null> {
  const parsed = attachmentSchema.safeParse(file);

  if (!parsed.success) {
    throw new Error("Invalid attachment metadata.");
  }

  if (
    !mongoose.isValidObjectId(taskId) ||
    !mongoose.isValidObjectId(userId)
  ) {
    throw new Error("Invalid task or user ID.");
  }

  const attachment = parsed.data;

  await connectDB();

  const task = await Task.findOneAndUpdate(
    {
      _id: taskId,
      userId,
      "attachments.key": { $ne: attachment.key },
    },
    {
      $push: {
        attachments: attachment,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!task) {
    return null;
  }

  return attachment;
}
