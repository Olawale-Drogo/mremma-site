import { NextResponse } from "next/server";
import { requireAdminRequest } from "../../../../lib/admin-auth";
import { getPrismaClient } from "../../../../lib/prisma";
import { validateProjectData } from "../../../../lib/project-validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isMissingProjectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2025"
  );
}

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await requireAdminRequest(request);
  if (denied) return denied;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateProjectData(body, true);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const project = await getPrismaClient().project.update({
      where: { id },
      data: result.data,
    });
    return NextResponse.json(project);
  } catch (error) {
    if (isMissingProjectError(error)) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    console.error("PROJECT UPDATE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const denied = await requireAdminRequest(request);
  if (denied) return denied;

  const { id } = await context.params;
  try {
    await getPrismaClient().project.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (isMissingProjectError(error)) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    console.error("PROJECT DELETE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
