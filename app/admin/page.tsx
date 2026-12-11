import Link from "next/link";

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-6xl mx-auto">

        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">
              Portfolio Dashboard
            </h1>

            <p className="text-gray-400 mt-2">
              Manage your projects and portfolio content.
            </p>
          </div>

          <Link
            href="/admin/projects/new"
            className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg font-medium"
          >
            + Add Project
          </Link>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-gray-900 p-6 rounded-xl">
            <h2 className="text-gray-400">Total Projects</h2>
            <p className="text-3xl font-bold mt-3">0</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl">
            <h2 className="text-gray-400">Published Projects</h2>
            <p className="text-3xl font-bold mt-3">0</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-xl">
            <h2 className="text-gray-400">Featured Projects</h2>
            <p className="text-3xl font-bold mt-3">0</p>
          </div>

        </section>

        <section className="mt-10 bg-gray-900 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">
            Your Projects
          </h2>

          <p className="text-gray-400">
            No projects added yet.
          </p>
        </section>

      </div>
    </main>
  );
}