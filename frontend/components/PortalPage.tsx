"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, BadgeDollarSign, Bell, BookOpen, CalendarCheck, ClipboardList, Radio, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/api";

type Summary = {
  admin: { pending_fees: number; low_attendance_students: number };
  teacher: { assignments: number; exams: number; messages: number };
  student: { attendance_rate: number; assignments_due: number; average_marks: number };
  parent: { latest_notice: { title: string } | null; pending_invoices: number };
  integrations: Record<string, string>;
};

const iconMap = [BadgeDollarSign, AlertTriangle, ClipboardList, BookOpen, CalendarCheck, Bell];

export function PortalPage({ role }: { role: "admin" | "teacher" | "student" | "parent" }) {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(async () => {
      setSummary(await apiRequest<Summary>("/portal-summary/"));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const cards = summary
    ? Object.entries(summary[role]).map(([label, value]) => ({
        label: label.replaceAll("_", " "),
        value: typeof value === "object" && value ? JSON.stringify(value) : String(value),
      }))
    : [];

  return (
    <div className="grid gap-5">
      <section className="rounded-lg bg-[#17202a] p-7 text-white soft-shadow">
        <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm">
          <Sparkles size={16} />
          {role.toUpperCase()} portal
        </div>
        <h3 className="mt-4 max-w-3xl text-4xl font-black">Focused workspace with only the tools this role needs.</h3>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = iconMap[index % iconMap.length];
          return (
            <motion.article key={card.label} whileHover={{ y: -5 }} className="rounded-lg bg-white p-5 soft-shadow">
              <Icon className="text-[#2f6fed]" size={24} />
              <p className="mt-4 text-sm font-bold capitalize text-[#657184]">{card.label}</p>
              <h4 className="mt-2 text-2xl font-black">{card.value}</h4>
            </motion.article>
          );
        })}
      </section>
      <section className="rounded-lg bg-white p-5 soft-shadow">
        <h3 className="text-xl font-black">Advanced integrations</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {summary ? Object.entries(summary.integrations).map(([name, status]) => (
            <div key={name} className="rounded-lg border border-[#dfe6ee] p-4">
              <div className="flex items-center gap-2 font-bold capitalize">
                <Radio size={17} className="text-[#13a673]" />
                {name.replaceAll("_", " ")}
              </div>
              <p className="mt-2 text-sm text-[#657184]">{status}</p>
            </div>
          )) : null}
        </div>
      </section>
    </div>
  );
}
