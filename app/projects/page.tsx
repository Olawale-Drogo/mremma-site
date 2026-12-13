import { connection } from "next/server";
import Footer from "../components/Footer";
import { getPrismaClient } from "../../lib/prisma";
import ProjectsClient from "./ProjectsClient";

export default async function ProjectsPage() {
  await connection();
  const projects = await getPrismaClient().project.findMany({
    where: { published: true },
    orderBy: [
      { featured: "desc" },
      { featuredOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <>
      <ProjectsClient projects={projects} />
      <Footer />
    </>
  );
}
