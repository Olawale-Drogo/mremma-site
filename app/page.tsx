import Link from "next/link";
import { connection } from "next/server";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import ProjectCard from "./components/ProjectCard";
import { getPrismaClient } from "../lib/prisma";

export default async function Home() {
  await connection();
  const featuredProjects = await getPrismaClient().project.findMany({
    where: { published: true, featured: true },
    orderBy: [
      { featuredOrder: "asc" },
      { createdAt: "desc" },
    ],
    take: 4,
  });

  return (
    <>
      <Hero />
      <main className="py-8 sm:py-12">
        <div className="page-shell">
          <header className="section-header space-y-3">
            <div className="grid place-items-center gap-3">
              <p className="eyebrow">Data strategy & digital growth</p>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">Mremma</h1>
            </div>
          </header>

          <div className="grid gap-4 md:grid-cols-2">
            {featuredProjects.map((project, index) => (
              <div key={project.id} className={index === featuredProjects.length - 1 ? "md:col-span-2" : ""}>
                <ProjectCard
                  title={project.title}
                  description={project.description}
                  tags={project.tags}
                  image={project.image}
                />
              </div>
            ))}

            <div className=" md:col-span-2 flex justify-center">
              <Link
                href="/projects"
                className="inline-block rounded-full bg-[var(--accent)] px-6 py-3 text-white hover:bg-[var(--accent-strong)]"
              >
                View All Projects
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}