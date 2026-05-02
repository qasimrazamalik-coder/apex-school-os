import { AppShell } from "@/components/AppShell";

export default function SettingsPage() {
  return (
    <AppShell title="Settings" subtitle="Security, roles, preferences, and deployment readiness">
      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Role access", "Admin, teacher, student, and parent roles are supported through backend profiles."],
          ["Authentication", "JWT login and signup are connected to the Django REST backend."],
          ["Production path", "Switch SQLite to PostgreSQL, configure environment variables, and deploy API/frontend separately."],
        ].map(([title, body]) => (
          <article key={title} className="rounded-lg bg-white p-5 soft-shadow">
            <h3 className="text-xl font-black">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#657184]">{body}</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
