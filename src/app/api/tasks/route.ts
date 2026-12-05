
// import { NextResponse } from "next/server";
// import { getServerSession } from "next-auth";
// import { z } from "zod";

// import { authOptions } from "@/lib/auth";
// import connectDB from "@/lib/mongodb";
// import Task from "@/models/Task";
// import { createTaskSchema } from "@/lib/validations/task";

// export async function GET() {
//   try {
//     const session = await getServerSession(authOptions);

//     if (!session?.user?.id) {
//       return NextResponse.json(
//         { message: "Unauthorized" },
//         { status: 401 }
//       );
//     }

//     await connectDB();

//     const tasks = await Task.find({
//       userId: session.user.id,
//     }).sort({ createdAt: -1 });

//     return NextResponse.json(
//       {
//         message: "Tasks retrieved successfully",
//         tasks,
//       },
//       { status: 200 }
//     );
//   } catch (error) {
//     console.error("Get tasks error:", error);

//     return NextResponse.json(
//       { message: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(request: Request) {
//   try {
//     const session = await getServerSession(authOptions);

//     if (!session?.user?.id) {
//       return NextResponse.json(
//         { message: "Unauthorized" },
//         { status: 401 }
//       );
//     }

//     let body: unknown;

//     try {
//       body = await request.json();
//     } catch {
//       return NextResponse.json(
//         { message: "Invalid JSON request body" },
//         { status: 400 }
//       );
//     }

//     const validation = createTaskSchema.safeParse(body);

//     if (!validation.success) {
//       return NextResponse.json(
//         {
//           message: "Validation failed",
//           errors: z.flattenError(validation.error).fieldErrors,
//         },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const task = await Task.create({
//       ...validation.data,
//       userId: session.user.id,
//     });

//     return NextResponse.json(
//       {
//         message: "Task created successfully",
//         task,
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Create task error:", error);

//     return NextResponse.json(
//       { message: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }





import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

// import type { FilterQuery } from "mongoose";

import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Task, { type ITask } from "@/models/Task";
import {
  createTaskSchema,
  taskStatusSchema,
  taskPrioritySchema,
} from "@/lib/validations/task";

const querySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const validation = querySchema.safeParse(
      Object.fromEntries(searchParams.entries())
    );

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Invalid query parameters",
          errors: z.flattenError(validation.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const { search, status, priority, page, limit } =
      validation.data;

    await connectDB();


    const filter = {
      userId: session.user.id,
      ...(search && {
        title: {
          $regex: escapeRegex(search),
          $options: "i" as const,
        },
      }),
      ...(status && { status }),
      ...(priority && { priority }),
    };

    if (search) {
      filter.title = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        message: "Tasks retrieved successfully",
        tasks,
        pagination: {
          total,
          totalPages,
          currentPage: page,
          limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get tasks error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const validation = createTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: z.flattenError(validation.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await Task.create({
      ...validation.data,
      userId: session.user.id,
    });

    return NextResponse.json(
      {
        message: "Task created successfully",
        task,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create task error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
