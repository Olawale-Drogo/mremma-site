import { NextResponse } from "next/server";
import { getPrismaClient } from "../../../lib/prisma";
import { requireAdminRequest } from "../../../lib/admin-auth";
import { validateProjectData } from "../../../lib/project-validation";

export async function GET() {
  try {
    const projects = await getPrismaClient().project.findMany({
      where: { published: true },
      orderBy: [
        { featured: "desc" },
        { featuredOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("PROJECT API ERROR:", error);

    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireAdminRequest(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = validateProjectData(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const project = await getPrismaClient().project.create({
      data: result.data,
    });
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("PROJECT CREATE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}