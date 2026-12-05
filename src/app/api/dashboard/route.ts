
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Types } from "mongoose";

import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Task from "@/models/Task";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !Types.ObjectId.isValid(session.user.id)) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const userId = new Types.ObjectId(session.user.id);
    const filter = { userId };

    const [total, todo, inProgress, completed, recentTasks] =
      await Promise.all([
        Task.countDocuments(filter),
        Task.countDocuments({ ...filter, status: "Todo" }),
        Task.countDocuments({ ...filter, status: "In Progress" }),
        Task.countDocuments({ ...filter, status: "Completed" }),
        Task.find(filter)
          .sort({ createdAt: -1 })
          .select("title status priority createdAt")
          .limit(5)
          .lean(),
      ]);

    return NextResponse.json({
      message: "Dashboard data retrieved successfully",
      statistics: {
        total,
        todo,
        inProgress,
        completed,
      },
      recentTasks: recentTasks.map((task) => ({
        _id: task._id.toString(),
        title: task.title,
        status: task.status,
        priority: task.priority,
        createdAt: task.createdAt?.toISOString() ?? null,
      })),
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
