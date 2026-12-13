import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  getAdminAuthConfigurationIssues,
  isAdminAuthenticated,
} from "../../../lib/admin-auth";
import AdminLoginForm from "./AdminLoginForm";

export default async function AdminLoginPage() {
  await connection();
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const configurationIssues = getAdminAuthConfigurationIssues();

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Admin
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">
          Sign in to your dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Use the admin credentials configured for this deployment.
        </p>

        {configurationIssues.length === 0 ? (
          <AdminLoginForm />
        ) : (
          <div
            role="status"
            className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          >
            <p>Admin sign-in is disabled because:</p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {configurationIssues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
            <p className="mt-3">
              Update your project-root <code>.env</code> and recreate the
              container to apply the changes.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
