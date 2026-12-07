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

| Technology | Purpose |
|---|---|
| Next.js 15 | Full-stack framework |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| NextAuth.js v4 | Authentication |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| bcryptjs | Password hashing |
| Zod | Data validation |
| React Hook Form | Form management |
| Uploadthing | File uploads |
| Lucide React | Icons |
| Sonner | Notifications |
| Vercel | Deployment |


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