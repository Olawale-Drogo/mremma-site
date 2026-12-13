import { NextResponse } from "next/server";
import { getPrismaClient } from "../../../lib/prisma";

export async function GET() {
  try {
    const projects = await getPrismaClient().project.findMany({
      orderBy: {
        createdAt: "desc",
      },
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