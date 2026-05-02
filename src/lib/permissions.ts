import type { AppUser } from "./auth";

export function canManageProject(user: AppUser, projectOwnerId: string) {
  return user.role === "ADMIN" || user.id === projectOwnerId;
}

export function canViewProject(user: AppUser, projectOwnerId: string, isMember: boolean) {
  return user.role === "ADMIN" || user.id === projectOwnerId || isMember;
}

export function canEditTask(user: AppUser, creatorId: string, assigneeId?: string | null) {
  return user.role === "ADMIN" || user.id === creatorId || user.id === assigneeId;
}

export function canCreateRecords(user: AppUser) {
  return user.role === "ADMIN" || user.role === "MEMBER";
}