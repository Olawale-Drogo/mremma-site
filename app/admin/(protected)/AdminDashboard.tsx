"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string | null;
  featured: boolean;
  featuredOrder: number | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

type ProjectForm = {
  title: string;
  description: string;
  category: string;
  tags: string;
  image: string;
  featured: boolean;
  featuredOrder: string;
  published: boolean;
};

const emptyForm: ProjectForm = {
  title: "",
  description: "",
  category: "",
  tags: "",
  image: "",
  featured: false,
  featuredOrder: "",
  published: false,
};

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function AdminDashboard({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const publishedCount = projects.filter((project) => project.published).length;
  const featuredCount = projects.filter((project) => project.featured).length;

  const openNewProject = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  };

  const openEditProject = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      description: project.description,
      category: project.category,
      tags: project.tags.join(", "),
      image: project.image ?? "",
      featured: project.featured,
      featuredOrder: project.featuredOrder?.toString() ?? "",
      published: project.published,
    });
    setError("");
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (!isSaving) {
      setIsFormOpen(false);
      setError("");
    }
  };

  const saveProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      image: form.image.trim() || null,
      featured: form.featured,
      featuredOrder: form.featuredOrder ? Number(form.featuredOrder) : null,
      published: form.published,
    };

    try {
      const response = await fetch(
        editingId ? `/api/projects/${editingId}` : "/api/projects",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save the project.");
      }

      const savedProject = result as Project;
      setProjects((current) =>
        editingId
          ? current.map((project) =>
              project.id === savedProject.id ? savedProject : project
            )
          : [savedProject, ...current]
      );
      setIsFormOpen(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save the project."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const updateProject = async (id: string, changes: Partial<Project>) => {
    setBusyProjectId(id);
    setError("");
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to update the project.");
      }

      const updatedProject = result as Project;
      setProjects((current) =>
        current.map((project) =>
          project.id === updatedProject.id ? updatedProject : project
        )
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update the project."
      );
    } finally {
      setBusyProjectId(null);
    }
  };

  const deleteProject = async (project: Project) => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) {
      return;
    }

    setBusyProjectId(project.id);
    setError("");
    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to delete the project.");
      }
      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete the project."
      );
    } finally {
      setBusyProjectId(null);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Portfolio dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Create and manage projects shown on your public portfolio.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/projects"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500"
            >
              View portfolio
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg px-4 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              Sign out
            </button>
          </div>
        </header>

        {error && !isFormOpen && (
          <p role="alert" className="mb-5 rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <section
          aria-label="Project statistics"
          className="mb-8 grid gap-4 sm:grid-cols-3"
        >
          {[
            { label: "Total projects", value: projects.length },
            { label: "Published", value: publishedCount },
            { label: "Featured", value: featuredCount },
          ].map((stat) => (
            <article
              key={stat.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
            </article>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Your projects</h2>
              <p className="mt-1 text-sm text-slate-400">
                Unpublished projects remain visible only in this dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProject}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add project
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 px-5 py-12 text-center">
              <h3 className="font-medium">No projects yet</h3>
              <p className="mt-2 text-sm text-slate-400">
                Add your first project to start building your portfolio.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{project.title}</h3>
                      <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                        {project.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${
                          project.published
                            ? "bg-emerald-950 text-emerald-300"
                            : "bg-amber-950 text-amber-300"
                        }`}
                      >
                        {project.published ? "Published" : "Draft"}
                      </span>
                      {project.featured && (
                        <span className="rounded-full bg-blue-950 px-2.5 py-1 text-xs text-blue-300">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                      {project.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Updated {new Date(project.updatedAt).toLocaleDateString()}
                      {project.tags.length > 0 && ` · ${project.tags.join(", ")}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:shrink-0">
                    <button
                      type="button"
                      disabled={busyProjectId === project.id}
                      onClick={() =>
                        updateProject(project.id, {
                          published: !project.published,
                        })
                      }
                      className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-600 disabled:opacity-50"
                    >
                      {project.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      disabled={busyProjectId === project.id}
                      onClick={() =>
                        updateProject(project.id, {
                          featured: !project.featured,
                          featuredOrder: project.featured
                            ? null
                            : Math.max(
                                0,
                                ...projects.map(
                                  (item) => item.featuredOrder ?? 0
                                )
                              ) + 1,
                        })
                      }
                      className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-blue-600 disabled:opacity-50"
                    >
                      {project.featured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditProject(project)}
                      className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyProjectId === project.id}
                      onClick={() => deleteProject(project)}
                      className="rounded-lg border border-red-900/80 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-black/70 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-form-title"
            className="mx-auto my-6 max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="project-form-title" className="text-xl font-semibold">
                {editingId ? "Edit project" : "Add project"}
              </h2>
              <button
                type="button"
                aria-label="Close project form"
                onClick={closeForm}
                className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ×
              </button>
            </div>

            {error && (
              <p role="alert" className="mb-4 rounded-lg border border-red-900 bg-red-950/60 p-3 text-sm text-red-200">
                {error}
              </p>
            )}

            <form onSubmit={saveProject} className="space-y-4">
              <label className="block text-sm text-slate-300">
                Project title
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  className={inputClass}
                />
              </label>

              <label className="block text-sm text-slate-300">
                Description
                <textarea
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className={inputClass}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">
                  Category
                  <input
                    required
                    maxLength={80}
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    placeholder="Data Analysis & BI"
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Tags (comma-separated)
                  <input
                    value={form.tags}
                    onChange={(event) =>
                      setForm({ ...form, tags: event.target.value })
                    }
                    placeholder="Analytics, SQL, Reporting"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block text-sm text-slate-300">
                Image URL (optional)
                <input
                  type="url"
                  maxLength={2048}
                  value={form.image}
                  onChange={(event) =>
                    setForm({ ...form, image: event.target.value })
                  }
                  placeholder="https://example.com/image.jpg"
                  className={inputClass}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-lg border border-slate-800 p-3 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(event) =>
                      setForm({ ...form, published: event.target.checked })
                    }
                    className="h-4 w-4 accent-blue-500"
                  />
                  Published on the public portfolio
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-slate-800 p-3 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) =>
                      setForm({ ...form, featured: event.target.checked })
                    }
                    className="h-4 w-4 accent-blue-500"
                  />
                  Feature on the homepage
                </label>
              </div>

              {form.featured && (
                <label className="block text-sm text-slate-300">
                  Featured order (optional)
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    step={1}
                    value={form.featuredOrder}
                    onChange={(event) =>
                      setForm({ ...form, featuredOrder: event.target.value })
                    }
                    className={inputClass}
                  />
                </label>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {isSaving
                    ? "Saving…"
                    : editingId
                      ? "Save changes"
                      : "Create project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
