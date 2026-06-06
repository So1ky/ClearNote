import { prisma } from "@/db/client";

export type NoteRole = "owner" | "editor" | "viewer";

export interface NoteAccess {
  role: NoteRole;
  canEdit: boolean;
  canManage: boolean;
}

const editableRoles: NoteRole[] = ["owner", "editor"];

export function accessFromRole(role: NoteRole): NoteAccess {
  return {
    role,
    canEdit: editableRoles.includes(role),
    canManage: role === "owner",
  };
}

export async function getNoteAccess(noteId: string, userId: string): Promise<NoteAccess | null> {
  const note = await prisma.note.findFirst({
    where: { id: noteId, deletedAt: null },
    select: {
      folder: { select: { userId: true } },
      members: {
        where: { userId },
        select: { role: true },
      },
    },
  });

  if (!note) return null;

  if (note.folder.userId === userId) {
    return accessFromRole("owner");
  }

  const membership = note.members[0];
  if (!membership) return null;

  return accessFromRole(membership.role as NoteRole);
}

export async function requireNoteAccess(
  noteId: string,
  userId: string,
  minRole: "viewer" | "editor" | "owner" = "viewer"
): Promise<NoteAccess> {
  const access = await getNoteAccess(noteId, userId);
  if (!access) throw new Error("Note not found");

  const order: NoteRole[] = ["viewer", "editor", "owner"];
  if (order.indexOf(access.role) < order.indexOf(minRole)) {
    throw new Error("Forbidden");
  }

  return access;
}

export function accessibleNoteWhere(userId: string) {
  return {
    deletedAt: null,
    OR: [{ folder: { userId } }, { members: { some: { userId } } }],
  };
}
