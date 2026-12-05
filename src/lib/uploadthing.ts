
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getToken } from "next-auth/jwt";
import { z } from "zod";

import connectDB from "@/lib/mongodb";
import Task from "@/models/Task";
import { saveTaskAttachment } from "@/services/uploadService";

const f = createUploadthing();

const uploadInputSchema = z.object({
  taskId: z.string().regex(/^[a-f\d]{24}$/i),
});

export const uploadRouter = {
  taskAttachment: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 5,
    },
    pdf: {
      maxFileSize: "4MB",
      maxFileCount: 5,
    },
    text: {
      maxFileSize: "64KB",
      maxFileCount: 5,
    },
  })
    .input(uploadInputSchema)
    .middleware(async ({ req, input }) => {
      const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
      });

      if (typeof token?.id !== "string") {
        throw new UploadThingError("Unauthorized.");
      }

      await connectDB();

      const task = await Task.findOne({
        _id: input.taskId,
        userId: token.id,
      }).select("_id");

      if (!task) {
        throw new UploadThingError("Task not found or access denied.");
      }

      return {
        userId: token.id,
        taskId: input.taskId,
      };
    })
    // .onUploadComplete(async ({ metadata, file }) => {
    //   try {
    //     const attachment = await saveTaskAttachment(
    //       metadata.taskId,
    //       metadata.userId,
    //       {
    //         name: file.name,
    //         url: file.url,
    //         key: file.key,
    //         size: file.size,
    //         type: file.type,
    //       }
    //     );

    //     if (!attachment) {
    //       throw new UploadThingError(
    //         "Failed to save attachment."
    //       );
    //     }

    //     return {
    //       success: true,
    //       attachment,
    //     };
    //   } catch (error) {
    //     console.error("Upload completion error:", error);

    //     if (error instanceof UploadThingError) {
    //       throw error;
    //     }

    //     throw new UploadThingError(
    //       "Failed to save attachment."
    //     );
    //   }
    // }),


.onUploadComplete(async ({ metadata, file }) => {
    try {
      const attachment = await saveTaskAttachment(
        metadata.taskId,
        metadata.userId,
        {
          name: file.name,
          url: file.url,
          key: file.key,
          size: file.size,
          type: file.type,
        }
      );
  
      if (!attachment) {
        throw new UploadThingError("Failed to save attachment.");
      }
  
      return {
        success: true,
        attachment: {
          name: attachment.name,
          url: attachment.url,
          key: attachment.key,
          size: attachment.size,
          type: attachment.type,
        },
      };
    } catch (error) {
      console.error("Upload completion error:", error);
  
      if (error instanceof UploadThingError) {
        throw error;
      }
  
      throw new UploadThingError("Failed to save attachment.");
    }
  }),
  
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
