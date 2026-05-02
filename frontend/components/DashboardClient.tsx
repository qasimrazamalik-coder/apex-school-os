"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  BadgeDollarSign,
  Bell,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  Library,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useState } from "react";
import { CampusScene } from "./CampusScene";
import { ThemeToggle } from "./ThemeToggle";
import { BrandLogo } from "./BrandLogo";
import type { DashboardData } from "@/lib/api";

const nav = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: GraduationCap },
  { label: "Teachers", href: "/teachers", icon: UsersRound },
  { label: "Attendance", href: "/attendance", icon: CalendarCheck },
  { label: "Finance", href: "/finance", icon: BadgeDollarSign },
  { label: "Library", href: "/library", icon: Library },
  { label: "Messages", href: "/messages", icon: MessageSquare },
  { label: "Settings", href: "/settings", icon: Settings },
];

const attendanceSeries = [
  { day: "Mon", rate: 90 },
  { day: "Tue", rate: 94 },
  { day: "Wed", rate: 91 },
  { day: "Thu", rate: 96 },
  { day: "Fri", rate: 92 },
  { day: "Sat", rate: 95 },
];

const modules = [
  "Smart admissions",
  "AI risk alerts",
  "QR attendance",
  "Fee invoices",
  "Exam analytics",
  "Parent portal",
  "Transport routes",
  "Audit logs",
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(value);
}

export function DashboardClient({ data }: { data: DashboardData }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const stats = [
    { label: "Students", value: data.totals.students, icon: GraduationCap, color: "text-[#2f6fed]" },
    { label: "Teachers", value: data.totals.teachers, icon: UsersRound, color: "text-[#13a673]" },
    { label: "Classes", value: data.totals.classes, icon: BookOpen, color: "text-[#ff6b5f]" },
    { label: "Attendance", value: `${data.attendance_rate}%`, icon: CalendarCheck, color: "text-[#f5a623]" },
  ];

  const classChart = data.top_classes.map((item) => ({
    name: `${item.name} ${item.section}`,
    students: item.student_count,
  }));

  return (
    <main className="min-h-screen grid-pattern">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-[var(--line)] bg-[var(--panel-soft)] p-5 backdrop-blur-xl lg:block">
          <BrandLogo />
          <nav className="mt-9 space-y-2">
            {nav.map((item, index) => (
              <motion.div
                key={item.label}
                whileHover={{ x: 6, scale: 1.02 }}
              >
                <Link
                  href={item.href}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold transition ${
                    index === 0 ? "bg-[var(--navy)] text-[var(--navy-invert)] soft-shadow" : "text-[var(--muted)] hover:bg-[var(--panel-muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </aside>

        <section className="w-full px-4 py-4 sm:px-6 lg:px-8">
          <header className="mb-5 flex items-center justify-between gap-3">
            <button className="grid h-11 w-11 place-items-center rounded-lg bg-[var(--panel)] text-[var(--foreground)] shadow-sm lg:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="relative max-w-xl flex-1">
              <Search className="pointer-events-none absolute left-4 top-3.5 text-[var(--muted)]" size={18} />
              <input className="h-12 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] pl-11 pr-4 outline-none transition focus:border-[var(--blue)] focus:ring-4 focus:ring-[#2f6fed]/10" placeholder="Search students, fees, classes..." />
            </div>
            <ThemeToggle />
            <button className="grid h-11 w-11 place-items-center rounded-lg bg-[#2f6fed] text-white shadow-sm" aria-label="Notifications">
              <Bell size={19} />
            </button>
          </header>

          <section className="grid gap-5 xl:grid-cols-[1.18fr_0.82fr]">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-lg bg-[#17202a] text-white soft-shadow">
              <div className="grid min-h-[360px] gap-4 md:grid-cols-[1fr_0.95fr]">
                <div className="p-7 sm:p-9">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm">
                    <Sparkles size={16} />
                    Live academic operating center
                  </div>
                  <h2 className="max-w-xl text-4xl font-black leading-tight sm:text-5xl">Manage admissions, attendance, fees, results, and parent communication in one system.</h2>
                  <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
                    {modules.map((module) => (
                      <motion.div key={module} whileHover={{ y: -4 }} className="rounded-lg border border-white/10 bg-white/8 px-3 py-3 text-sm text-white/88">
                        {module}
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div className="min-h-[320px]">
                  <CampusScene />
                </div>
              </div>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <motion.div whileHover={{ y: -5 }} className="rounded-lg bg-[var(--panel)] p-6 soft-shadow">
                <p className="text-sm font-semibold text-[var(--muted)]">Collected fees</p>
                <h3 className="mt-2 text-3xl font-black">Rs {formatMoney(Number(data.fee_collected))}</h3>
                <p className="mt-3 text-sm text-[var(--muted)]">Pending: Rs {formatMoney(Number(data.fee_pending))}</p>
              </motion.div>
              <motion.div whileHover={{ y: -5 }} className="rounded-lg bg-[var(--panel)] p-6 soft-shadow">
                <p className="text-sm font-semibold text-[var(--muted)]">Average marks</p>
                <h3 className="mt-2 text-3xl font-black">{data.average_marks}%</h3>
                <p className="mt-3 text-sm text-[var(--muted)]">Exam analytics ready for class-wise reporting.</p>
              </motion.div>
            </div>
          </section>

          <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <motion.article key={stat.label} whileHover={{ y: -6, scale: 1.015 }} className="rounded-lg border border-[var(--line)] bg-[var(--panel)] p-5 transition hover:border-[#2f6fed]/35">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--muted)]">{stat.label}</p>
                  <stat.icon className={stat.color} size={22} />
                </div>
                <p className="mt-3 text-3xl font-black">{stat.value}</p>
              </motion.article>
            ))}
          </section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-lg bg-[var(--panel)] p-5 soft-shadow">
              <h3 className="text-lg font-bold">Attendance trend</h3>
              <div className="mt-4 h-72">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={attendanceSeries}>
                      <defs>
                        <linearGradient id="attendance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#13a673" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#13a673" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dfe6ee" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="rate" stroke="#13a673" fill="url(#attendance)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </div>

            <div className="rounded-lg bg-[var(--panel)] p-5 soft-shadow">
              <h3 className="text-lg font-bold">Class strength</h3>
              <div className="mt-4 h-72">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={classChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dfe6ee" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="students" fill="#2f6fed" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : null}
              </div>
            </div>
          </section>

          <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.8fr]">
            <div className="rounded-lg bg-[var(--panel)] p-5 soft-shadow">
              <h3 className="text-lg font-bold">Priority workflows</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {["Create fee invoice", "Mark attendance", "Publish notice", "Generate result card"].map((action) => (
                  <motion.button key={action} whileHover={{ scale: 1.02 }} className="rounded-lg border border-[#dfe6ee] px-4 py-4 text-left font-semibold transition hover:border-[#ff6b5f] hover:bg-[#fff4f2]">
                    {action}
                  </motion.button>
                ))}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--panel)] p-5 soft-shadow">
              <h3 className="text-lg font-bold">Notices</h3>
              <div className="mt-4 space-y-3">
                {data.recent_notices.map((notice) => (
                  <div key={notice.title} className="rounded-lg border border-[#dfe6ee] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{notice.title}</p>
                      <span className="rounded-md bg-[#edf4ff] px-2 py-1 text-xs font-bold text-[#2f6fed]">{notice.priority}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#657184]">Audience: {notice.audience}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
