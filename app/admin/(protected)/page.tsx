import { getPrismaClient } from "../../../lib/prisma";
import AdminDashboard from "./AdminDashboard";

export default async function AdminPage() {
  const projects = await getPrismaClient().project.findMany({
    orderBy: [{ updatedAt: "desc" }],
  });

  return (
    <AdminDashboard
      initialProjects={projects.map((project) => ({
        ...project,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      }))}
    />
  );
}
