"use client";

import { useEffect, useMemo, useState } from "react";
import ProjectCard from "../components/ProjectCard";

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string | null;
  featured: boolean;
  featuredOrder: number | null;
};

const INITIAL_VISIBLE_PROJECTS = 2;
const PROJECTS_PER_CLICK = 2;

export default function ProjectsClient({ projects }: { projects: Project[] }) {
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);

  const sections = useMemo(() => {
    const groups = new Map<string, Project[]>();
    for (const project of projects) {
      const category = project.category.trim() || "Other projects";
      groups.set(category, [...(groups.get(category) ?? []), project]);
    }
    return [...groups.entries()];
  }, [projects]);

  useEffect(() => {
    if (scrollTarget) {
      document
        .getElementById(scrollTarget)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [scrollTarget]);

  const showMore = (category: string, count: number, target: string) => {
    setVisibleCounts((current) => ({
      ...current,
      [category]: Math.min(
        (current[category] ?? INITIAL_VISIBLE_PROJECTS) + PROJECTS_PER_CLICK,
        count
      ),
    }));
    setScrollTarget(target);
  };

  return (
    <main className="py-8 sm:py-12">
      <div className="page-shell">
        <header className="section-header px-3 text-center sm:py-4">
          <p className="eyebrow">Selected work</p>
          <h1 className="text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            Projects
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
            A closer look at the systems, analysis, and decisions behind my
            work.
          </p>
        </header>

        {sections.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center text-[var(--muted)]">
            Published projects will appear here soon.
          </p>
        ) : (
          <div className="space-y-12">
            {sections.map(([category, categoryProjects], sectionIndex) => {
              const sectionId = `project-section-${sectionIndex}`;
              const visibleCount = Math.min(
                visibleCounts[category] ?? INITIAL_VISIBLE_PROJECTS,
                categoryProjects.length
              );
              const visibleProjects = categoryProjects.slice(0, visibleCount);
              const hasMore = categoryProjects.length > visibleCount;
              const isExpanded = visibleCount > INITIAL_VISIBLE_PROJECTS;

              return (
                <section key={category}>
                  <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="eyebrow">Focus area</p>
                      <h2 className="mt-2 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                        {category}
                      </h2>
                    </div>
                    <p className="max-w-2xl text-sm text-[var(--muted)] md:text-right">
                      Selected projects and outcomes in {category.toLowerCase()}.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {visibleProjects.map((project, index) => (
                      <div
                        key={project.id}
                        id={`${sectionId}-project-${index}`}
                        className={
                          index === visibleProjects.length - 1 &&
                          visibleProjects.length % 2 !== 0
                            ? "md:col-span-2"
                            : ""
                        }
                      >
                        <ProjectCard
                          title={project.title}
                          description={project.description}
                          tags={project.tags}
                          image={project.image}
                        />
                      </div>
                    ))}
                  </div>

                  {hasMore && (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          showMore(
                            category,
                            categoryProjects.length,
                            `${sectionId}-project-${visibleCount}`
                          )
                        }
                        className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-strong)]"
                      >
                        Show more
                      </button>
                    </div>
                  )}

                  {isExpanded && !hasMore && (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCounts((current) => ({
                            ...current,
                            [category]: INITIAL_VISIBLE_PROJECTS,
                          }))
                        }
                        className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-strong)]"
                      >
                        Show less
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
