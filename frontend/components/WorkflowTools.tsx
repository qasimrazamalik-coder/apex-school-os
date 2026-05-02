"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BadgeDollarSign, CalendarCheck, ClipboardList, Send } from "lucide-react";
import { apiRequest, normalizeApiList, type ApiList } from "@/lib/api";
import { authHeaders } from "@/lib/auth";

type Option = { id: number; name?: string; full_name?: string; title?: string };

function label(item: Option) {
  return item.name ?? item.full_name ?? item.title ?? `#${item.id}`;
}

export function WorkflowTools() {
  const [classes, setClasses] = useState<Option[]>([]);
  const [exams, setExams] = useState<Option[]>([]);
  const [students, setStudents] = useState<Option[]>([]);
  const [message, setMessage] = useState("Ready for bulk school operations.");

  useEffect(() => {
    const frame = requestAnimationFrame(async () => {
      const [classPayload, examPayload, studentPayload] = await Promise.all([
        apiRequest<ApiList<Option>>("/classes/"),
        apiRequest<ApiList<Option>>("/exams/"),
        apiRequest<ApiList<Option>>("/students/"),
      ]);
      setClasses(normalizeApiList(classPayload));
      setExams(normalizeApiList(examPayload));
      setStudents(normalizeApiList(studentPayload));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function submit(path: string, payload: Record<string, unknown>) {
    try {
      const result = await apiRequest<Record<string, unknown>>(path, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      setMessage(JSON.stringify(result));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Workflow failed");
    }
  }

  function bulkAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void submit("/attendance/bulk_mark/", {
      class_room: data.get("class_room"),
      date: data.get("date"),
      status: data.get("status"),
      remarks: data.get("remarks"),
    });
  }

  function monthlyFees(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void submit("/fees/generate_monthly/", {
      class_room: data.get("class_room"),
      month: data.get("month"),
      tuition_fee: data.get("tuition_fee"),
      due_date: data.get("due_date"),
    });
  }

  function bulkResults(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const exam = data.get("exam");
    const marks_obtained = data.get("marks_obtained");
    const marks = students.slice(0, 10).map((student) => ({ student: student.id, marks_obtained }));
    void submit("/results/bulk_enter/", { exam, marks });
  }

  const forms = [
    { title: "Bulk Attendance", icon: CalendarCheck, onSubmit: bulkAttendance },
    { title: "Monthly Fees", icon: BadgeDollarSign, onSubmit: monthlyFees },
    { title: "Bulk Results", icon: ClipboardList, onSubmit: bulkResults },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      {forms.map((form) => (
        <motion.form key={form.title} onSubmit={form.onSubmit} whileHover={{ y: -5 }} className="rounded-lg bg-white p-5 soft-shadow">
          <form.icon className="text-[#2f6fed]" size={26} />
          <h3 className="mt-4 text-xl font-black">{form.title}</h3>
          <div className="mt-4 grid gap-3">
            {form.title !== "Bulk Results" ? (
              <select name="class_room" required className="h-11 rounded-lg border border-[#dfe6ee] px-3">
                <option value="">Class</option>
                {classes.map((item) => <option key={item.id} value={item.id}>{label(item)}</option>)}
              </select>
            ) : (
              <select name="exam" required className="h-11 rounded-lg border border-[#dfe6ee] px-3">
                <option value="">Exam</option>
                {exams.map((item) => <option key={item.id} value={item.id}>{label(item)}</option>)}
              </select>
            )}
            {form.title === "Bulk Attendance" ? (
              <>
                <input name="date" type="date" required className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
                <select name="status" className="h-11 rounded-lg border border-[#dfe6ee] px-3">
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                  <option value="leave">Leave</option>
                </select>
                <input name="remarks" placeholder="Remarks" className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
              </>
            ) : null}
            {form.title === "Monthly Fees" ? (
              <>
                <input name="month" placeholder="May 2026" required className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
                <input name="tuition_fee" type="number" placeholder="Tuition fee" required className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
                <input name="due_date" type="date" required className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
              </>
            ) : null}
            {form.title === "Bulk Results" ? (
              <input name="marks_obtained" type="number" placeholder="Marks for selected students" required className="h-11 rounded-lg border border-[#dfe6ee] px-3" />
            ) : null}
          </div>
          <button className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#17202a] px-4 py-3 font-bold text-white">
            <Send size={17} />
            Run workflow
          </button>
        </motion.form>
      ))}
      <div className="rounded-lg bg-[#17202a] p-5 text-white xl:col-span-3">
        <p className="font-bold">Workflow result</p>
        <p className="mt-2 text-sm text-white/80">{message}</p>
      </div>
    </div>
  );
}
