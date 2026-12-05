
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Task, { type ITask } from "@/models/Task";
import { updateTaskSchema } from "@/lib/validations/task";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}

function isValidId(id: string) {
  return /^[a-f\d]{24}$/i.test(id);
}

// GET: Retrieve a single task
export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const userId = await getAuthenticatedUser();

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return Response.json({ message: "Invalid task ID" }, { status: 400 });
    }

    await connectDB();

    const task = await Task.findOne({ _id: id, userId });

    if (!task) {
      return Response.json({ message: "Task not found" }, { status: 404 });
    }

    return Response.json({ task }, { status: 200 });
  } catch (error) {
    console.error("GET task error:", error);
    return Response.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT: Update an existing task
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    const userId = await getAuthenticatedUser();

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return Response.json({ message: "Invalid task ID" }, { status: 400 });
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json({ message: "Invalid JSON body" }, { status: 400 });
    }

    const validation = updateTaskSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        {
          message: "Validation failed",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const { dueDate, ...fields } = validation.data;

    const update: {
      $set: Partial<ITask>;
      $unset?: { dueDate: 1 };
    } = {
      $set: fields,
    };

    if ("dueDate" in validation.data) {
      if (dueDate) {
        update.$set.dueDate = dueDate;
      } else {
        update.$unset = { dueDate: 1 };
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: id, userId },
      update,
      { new: true, runValidators: true }
    );

    if (!task) {
      return Response.json({ message: "Task not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Task updated successfully", task },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT task error:", error);
    return Response.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE: Remove an existing task
export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const userId = await getAuthenticatedUser();

    if (!userId) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!isValidId(id)) {
      return Response.json({ message: "Invalid task ID" }, { status: 400 });
    }

    await connectDB();

    const task = await Task.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!task) {
      return Response.json({ message: "Task not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Task deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE task error:", error);
    return Response.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

