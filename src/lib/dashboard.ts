import { TaskPriority, TaskStatus } from "@prisma/client";
import type { AppUser } from "./auth";
import { db } from "./db";

function accessibleProjectFilter(user: AppUser) {
  return user.role === "ADMIN"
    ? {}
    : {
        OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }],
      };
}

export type DashboardProject = {
  id: string;
  name: string;
  description: string | null;
  color: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  taskCount: number;
  doneCount: number;
  memberCount: number;
  latestTasks: Array<{
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: Date | null;
    assigneeName: string | null;
  }>;
};

export async function getDashboardData(user: AppUser) {
  const [projects, totalTasks, completedTasks, overdueTasks, assignedTasks, recentTasks] = await Promise.all([
    db.project.findMany({
      where: accessibleProjectFilter(user),
      orderBy: [{ updatedAt: "desc" }],
      include: {
        members: true,
        tasks: {
          orderBy: [{ updatedAt: "desc" }],
          take: 3,
          include: { assignee: { select: { name: true } } },
        },
      },
    }),
    db.task.count({
      where: user.role === "ADMIN" ? {} : { project: accessibleProjectFilter(user) },
    }),
    db.task.count({
      where: {
        ...(user.role === "ADMIN" ? {} : { project: accessibleProjectFilter(user) }),
        status: TaskStatus.DONE,
      },
    }),
    db.task.count({
      where: {
        ...(user.role === "ADMIN" ? {} : { project: accessibleProjectFilter(user) }),
        dueDate: { lt: new Date() },
        status: { not: TaskStatus.DONE },
      },
    }),
    db.task.count({
      where: {
        assigneeId: user.id,
        status: { not: TaskStatus.DONE },
      },
    }),
    db.task.findMany({
      where: user.role === "ADMIN" ? {} : { project: accessibleProjectFilter(user) },
      orderBy: [{ updatedAt: "desc" }],
      take: 8,
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { name: true } },
      },
    }),
  ]);

  const normalizedProjects: DashboardProject[] = projects.map((project) => {
    const tasks = project.tasks;
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      color: project.color,
      ownerId: project.ownerId,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      taskCount: tasks.length,
      doneCount: tasks.filter((task) => task.status === TaskStatus.DONE).length,
      memberCount: project.members.length,
      latestTasks: tasks.map((task) => ({
        id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        assigneeName: task.assignee?.name ?? null,
      })),
    };
  });

  return {
    projects: normalizedProjects,
    stats: {
      totalProjects: projects.length,
      totalTasks,
      completedTasks,
      overdueTasks,
      assignedTasks,
    },
    recentTasks: recentTasks.map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      projectId: task.project.id,
      projectName: task.project.name,
      dueDate: task.dueDate,
      assigneeName: task.assignee?.name ?? null,
    })),
  };
}

export async function getProjectData(user: AppUser, projectId: string) {
  const project = await db.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: { id: true, name: true, email: true, role: true } },
      members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
      tasks: {
        orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
        include: {
          assignee: { select: { id: true, name: true, email: true, role: true } },
          creator: { select: { id: true, name: true, email: true, role: true } },
        },
      },
    },
  });

  if (!project) {
    return null;
  }

  const memberIds = project.members.map((member) => member.userId);
  const hasAccess =
    user.role === "ADMIN" || project.ownerId === user.id || memberIds.includes(user.id);

  if (!hasAccess) {
    return null;
  }

  return {
    project: {
      id: project.id,
      name: project.name,
      description: project.description,
      color: project.color,
      ownerId: project.ownerId,
      ownerName: project.owner.name,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    },
    members: project.members.map((member) => ({
      id: member.id,
      userId: member.userId,
      name: member.user.name,
      email: member.user.email,
      role: member.user.role,
      joinedAt: member.joinedAt,
    })),
    tasks: project.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      assignee: task.assignee,
      creator: task.creator,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    })),
    isOwner: project.ownerId === user.id,
  };
}