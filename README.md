# TaskFlow – Task Management Application

TaskFlow is a full-stack task management application built with Next.js 15. It allows users to manage their daily tasks, organize work by status and priority, track deadlines, and attach files to tasks.


## Features

- **User Authentication:** Register and log in using email and password.
- **Dashboard:** View task statistics and recent tasks.
- **Task Management:** Create, view, update, and delete tasks.
- **Task Status:** Organize tasks into Todo, In Progress, and Completed.
- **Task Priority:** Set Low, Medium, or High priority.
- **Due Dates:** Assign deadlines to tasks.
- **Search and Filtering:** Search tasks and filter by status and priority.
- **Pagination:** Navigate through task lists.
- **File Attachments:** Upload and manage task attachments.
- **Data Security:** Protect user accounts and ensure users can only access their own tasks.


## Technology Stack

TaskFlow is built with Next.js 15 and TypeScript. It uses Tailwind CSS v4 for styling, NextAuth.js for authentication, MongoDB Atlas and Mongoose for database management, bcryptjs for password hashing, and Zod for validation. React Hook Form handles forms, Uploadthing manages file uploads, Lucide React provides icons, Sonner displays notifications, and Vercel is used for deployment.


## Database

TaskFlow uses MongoDB Atlas with Mongoose.

It includes two main data models:

- **User:** Stores registered user information and hashed passwords.
- **Task:** Stores task details, status, priority, due dates, attachments, and user ownership.

Each task is associated with its owner to ensure data isolation between users.

## Authentication and Security

- Credentials-based authentication using NextAuth.js.
- Password hashing with bcryptjs.
- Server-side validation using Zod.
- Protected dashboard routes.
- Authentication checks on task API endpoints.
- User ownership verification for task operations.
- Environment variables for sensitive configuration.


## Deployment

TaskFlow is deployed using Vercel.


## Live Application

Visit the deployed application:

https://nextjs-finalproject-taskflow.vercel.app/login

---

**TaskFlow – Organize Your Tasks, Manage Your Time, and Stay Productive.**