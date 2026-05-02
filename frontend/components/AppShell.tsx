"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeDollarSign,
  Bell,
  BookOpen,
  Bus,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  X,
  UsersRound,
} from "lucide-react";
import { clearSession, getSession } from "@/lib/auth";
import { ThemeToggle } from "./ThemeToggle";
import { BrandLogo } from "./BrandLogo";

const nav = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Admin Portal", href: "/admin-portal", icon: ShieldCheck },
  { label: "Teacher Portal", href: "/teacher-portal", icon: UsersRound },
  { label: "Student Portal", href: "/student-portal", icon: GraduationCap },
  { label: "Parent Portal", href: "/parent-portal", icon: MessageSquare },
  { label: "Students", href: "/students", icon: GraduationCap },
  { label: "Teachers", href: "/teachers", icon: UsersRound },
  { label: "Classes", href: "/classes", icon: BookOpen },
  { label: "Subjects", href: "/subjects", icon: BookOpen },
  { label: "Attendance", href: "/attendance", icon: CalendarCheck },
  { label: "Exams", href: "/exams", icon: ClipboardList },
  { label: "Results", href: "/results", icon: ClipboardList },
  { label: "Assignments", href: "/assignments", icon: ClipboardList },
  { label: "Timetable", href: "/timetable", icon: CalendarCheck },
  { label: "Workflows", href: "/workflows", icon: ClipboardList },
  { label: "Finance", href: "/finance", icon: BadgeDollarSign },
  { label: "Payments", href: "/payments", icon: BadgeDollarSign },
  { label: "Library", href: "/library", icon: Library },
  { label: "Book Issues", href: "/book-issues", icon: Library },
  { label: "Transport", href: "/transport", icon: Bus },
  { label: "Notices", href: "/notices", icon: Bell },
  { label: "Messages", href: "/messages", icon: MessageSquare },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Audit Logs", href: "/audit-logs", icon: ShieldCheck },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const session = useMemo(() => (ready ? getSession() : null), [ready]);
  const role = session?.profile?.role ?? "guest";

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (ready && !session) router.push("/login");
  }, [ready, router, session]);

  function logout() {
    clearSession();
    router.push("/login");
  }

  const visibleNav = nav.filter((item) => {
    if (role === "teacher") return !["/finance", "/payments", "/admin-portal", "/student-portal", "/parent-portal", "/audit-logs", "/settings"].includes(item.href);
    if (role === "student") return ["/", "/student-portal", "/attendance", "/assignments", "/results", "/timetable", "/notices", "/messages", "/notifications"].includes(item.href);
    if (role === "parent") return ["/", "/parent-portal", "/finance", "/notices", "/messages"].includes(item.href);
    return true;
  });

  const sidebar = (
    <>
      <Link href="/" className="flex items-center gap-3">
        <BrandLogo />
      </Link>
      <nav className="mt-8 space-y-2">
        {visibleNav.map((item) => {
          const active = pathname === item.href;
          return (
            <motion.div key={item.href} whileHover={{ x: 6, scale: 1.02 }}>
              <Link
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-[var(--navy)] text-[var(--navy-invert)] soft-shadow"
                    : "text-[var(--muted)] hover:bg-[var(--panel-muted)] hover:text-[var(--foreground)]"
                }`}
                href={item.href}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            </motion.div>
          );
        })}
      </nav>
    </>
  );

  return (
    <main className="min-h-screen grid-pattern">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--panel-soft)] p-5 backdrop-blur-xl lg:block">
          {sidebar}
        </aside>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 bg-black/40 lg:hidden">
            <aside className="h-full w-80 max-w-[86vw] overflow-y-auto border-r border-[var(--line)] bg-[var(--panel)] p-5">
              <div className="mb-4 flex justify-end">
                <button onClick={() => setMobileOpen(false)} className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--line)]" aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>
              {sidebar}
            </aside>
          </div>
        ) : null}
        <section className="w-full px-4 py-4 sm:px-6 lg:px-8">
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="grid h-11 w-11 place-items-center rounded-lg border border-[var(--line)] bg-[var(--panel)] lg:hidden" aria-label="Open menu">
                <Menu size={20} />
              </button>
              <div>
              <p className="text-sm font-semibold text-[#657184]">{subtitle}</p>
              <h2 className="text-3xl font-black">{title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/login" className="rounded-lg border border-[#dfe6ee] bg-white px-4 py-2 text-sm font-bold hover:border-[#2f6fed]">
                Login
              </Link>
              <Link href="/signup" className="rounded-lg bg-[#2f6fed] px-4 py-2 text-sm font-bold text-white">
                Signup
              </Link>
              <button className="grid h-10 w-10 place-items-center rounded-lg bg-white shadow-sm" aria-label="Notifications">
                <Bell size={18} />
              </button>
              {session ? (
                <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-lg bg-[#17202a] text-white shadow-sm" aria-label="Logout">
                  <LogOut size={18} />
                </button>
              ) : null}
            </div>
          </header>
          {children}
        </section>
      </div>
    </main>
  );
}
