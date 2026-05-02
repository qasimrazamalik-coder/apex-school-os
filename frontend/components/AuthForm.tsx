"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { saveSession, type Session } from "@/lib/auth";

const roles = [
  { label: "Admin", value: "admin" },
  { label: "Teacher", value: "teacher" },
  { label: "Student", value: "student" },
];

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [message, setMessage] = useState("Use demo admin credentials or create a new role account.");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const session =
        mode === "login"
          ? await apiRequest<Session>("/auth/token/", {
              method: "POST",
              body: JSON.stringify({ username: data.get("username"), password: data.get("password") }),
            })
          : await apiRequest<Session>("/auth/register/", {
              method: "POST",
              body: JSON.stringify({
                username: data.get("username"),
                email: data.get("email"),
                password: data.get("password"),
                first_name: data.get("first_name"),
                last_name: data.get("last_name"),
                role: data.get("role"),
                phone: data.get("phone"),
              }),
            });
      if (mode === "login") {
        const profile = await apiRequest<Pick<Session, "user" | "profile">>("/auth/me/", {
          headers: { Authorization: `Bearer ${session.access}` },
        });
        saveSession({ ...session, ...profile });
      } else {
        saveSession(session);
      }
      router.push("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f8fb] px-4 py-8 grid-pattern">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl rounded-lg bg-white p-6 soft-shadow">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-[#17202a] text-white">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#657184]">Apex School Command OS</p>
            <h1 className="text-3xl font-black">{mode === "login" ? "Login" : "Create account"}</h1>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-bold text-[#657184]">Username</span>
            <input name="username" required className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" defaultValue={mode === "login" ? "admin" : ""} />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-[#657184]">Password</span>
            <input name="password" type="password" required minLength={8} className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" defaultValue={mode === "login" ? "admin12345" : ""} />
          </label>
          {mode === "signup" ? (
            <>
              <label>
                <span className="mb-1 block text-sm font-bold text-[#657184]">First Name</span>
                <input name="first_name" required className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-bold text-[#657184]">Last Name</span>
                <input name="last_name" className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-bold text-[#657184]">Email</span>
                <input name="email" type="email" required className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-bold text-[#657184]">Phone</span>
                <input name="phone" className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block text-sm font-bold text-[#657184]">Role</span>
                <select name="role" required className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]">
                  {roles.map((role) => (
                    <option key={role.value} value={role.value}>{role.label}</option>
                  ))}
                </select>
              </label>
            </>
          ) : null}
        </div>
        <button className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#17202a] px-5 py-3 font-bold text-white transition hover:bg-[#2f6fed]">
          {mode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
          {mode === "login" ? "Login" : "Signup"}
        </button>
        <p className="mt-3 text-sm text-[#657184]">{message}</p>
        <div className="mt-5 flex items-center justify-between text-sm">
          <Link href="/" className="font-bold text-[#2f6fed]">Back to dashboard</Link>
          <Link href={mode === "login" ? "/signup" : "/login"} className="inline-flex items-center gap-2 font-bold text-[#17202a]">
            <Lock size={15} />
            {mode === "login" ? "Need signup?" : "Already registered?"}
          </Link>
        </div>
      </motion.form>
    </main>
  );
}
