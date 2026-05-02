"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, Edit3, Plus, RefreshCw, Save, Search, Trash2, X } from "lucide-react";
import { apiRequest, normalizeApiList } from "@/lib/api";
import { authHeaders } from "@/lib/auth";

type Value = string | number | boolean | null;
type Row = Record<string, Value>;

export type FieldConfig = {
  name: string;
  label: string;
  type?: "text" | "email" | "number" | "date" | "datetime-local" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: Array<{ label: string; value: string | number }>;
  reference?: {
    endpoint: string;
    labelKey: string;
    valueKey?: string;
  };
};

export type ModuleConfig = {
  title: string;
  subtitle: string;
  endpoint: string;
  columns: Array<{ key: string; label: string }>;
  fields: FieldConfig[];
  accent?: string;
  readOnly?: boolean;
};

type ApiList = Row[] | { results: Row[] };
type SortState = { key: string; direction: "asc" | "desc" };

function emptyForm(fields: FieldConfig[]) {
  return fields.reduce<Record<string, Value>>((acc, field) => {
    acc[field.name] = field.type === "checkbox" ? false : "";
    return acc;
  }, {});
}

function normalizeList(payload: ApiList): Row[] {
  return normalizeApiList(payload);
}

function buildPayload(fields: FieldConfig[], form: Record<string, Value>) {
  return fields.reduce<Record<string, Value>>((payload, field) => {
    const value = form[field.name];
    if (value === "" && !field.required) return payload;
    payload[field.name] = value;
    return payload;
  }, {});
}

export function ModulePage({ config }: { config: ModuleConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, Value>>(() => emptyForm(config.fields));
  const [editingId, setEditingId] = useState<Value>(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Ready");
  const [loading, setLoading] = useState(true);
  const [references, setReferences] = useState<Record<string, Array<{ label: string; value: string | number }>>>({});
  const [sort, setSort] = useState<SortState | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filteredRows = useMemo(() => {
    const needle = query.toLowerCase().trim();
    if (!needle) return rows;
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(needle));
  }, [query, rows]);

  const sortedRows = useMemo(() => {
    if (!sort) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      const left = String(a[sort.key] ?? "");
      const right = String(b[sort.key] ?? "");
      return sort.direction === "asc" ? left.localeCompare(right) : right.localeCompare(left);
    });
  }, [filteredRows, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const pageRows = sortedRows.slice((page - 1) * pageSize, page * pageSize);

  async function loadRows() {
    setLoading(true);
    try {
      const payload = await apiRequest<ApiList>(config.endpoint);
      setRows(normalizeList(payload));
      setMessage("Synced with backend");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadRows();
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  useEffect(() => {
    const fields = config.fields.filter((field) => field.reference);
    if (!fields.length) return;
    const frame = requestAnimationFrame(async () => {
      const next: Record<string, Array<{ label: string; value: string | number }>> = {};
      await Promise.all(
        fields.map(async (field) => {
          if (!field.reference) return;
          const payload = await apiRequest<ApiList>(field.reference.endpoint);
          next[field.name] = normalizeList(payload).map((row) => ({
            label: String(row[field.reference!.labelKey] ?? row.id),
            value: String(row[field.reference!.valueKey ?? "id"]),
          }));
        })
      );
      setReferences(next);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  function setField(name: string, value: Value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function edit(row: Row) {
    const next = emptyForm(config.fields);
    config.fields.forEach((field) => {
      next[field.name] = row[field.name] ?? next[field.name];
    });
    setForm(next);
    setEditingId(row.id);
    setMessage(`Editing #${String(row.id)}`);
  }

  function reset() {
    setForm(emptyForm(config.fields));
    setEditingId(null);
  }

  function toggleSort(key: string) {
    setSort((current) => current?.key === key ? { key, direction: current.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" });
  }

  function exportCsv() {
    const headers = config.columns.map((column) => column.label).join(",");
    const body = sortedRows.map((row) => config.columns.map((column) => `"${String(row[column.key] ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([`${headers}\n${body}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${config.title.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const path = editingId ? `${config.endpoint}${editingId}/` : config.endpoint;
    try {
      await apiRequest<Row>(path, {
        method: editingId ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(buildPayload(config.fields, form)),
      });
      reset();
      await loadRows();
      setMessage(editingId ? "Record updated" : "Record created");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed. Login first for write access.");
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete record #${String(row.id)}?`)) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api"}${config.endpoint}${String(row.id)}/`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      await loadRows();
      setMessage("Record deleted");
    } catch {
      setMessage("Delete failed. Login first for write access.");
    }
  }

  return (
    <div className={`grid gap-5 ${config.readOnly ? "" : "xl:grid-cols-[0.82fr_1.18fr]"}`}>
      {!config.readOnly ? <motion.form onSubmit={submit} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg bg-white p-5 soft-shadow">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#657184]">{editingId ? "Update record" : "Create record"}</p>
            <h3 className="text-xl font-black">{config.title}</h3>
          </div>
          <button type="button" onClick={reset} className="grid h-10 w-10 place-items-center rounded-lg border border-[#dfe6ee]" aria-label="Clear form">
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {config.fields.map((field) => (
            <label key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
              <span className="mb-1 block text-sm font-bold text-[#657184]">{field.label}</span>
              {field.type === "textarea" ? (
                <textarea value={String(form[field.name] ?? "")} onChange={(event) => setField(field.name, event.target.value)} required={field.required} className="min-h-28 w-full rounded-lg border border-[#dfe6ee] px-3 py-2 outline-none focus:border-[#2f6fed]" />
              ) : field.type === "select" ? (
                <select value={String(form[field.name] ?? "")} onChange={(event) => setField(field.name, event.target.value)} required={field.required} className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]">
                  <option value="">Select</option>
                  {(field.reference ? references[field.name] : field.options)?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "checkbox" ? (
                <input type="checkbox" checked={Boolean(form[field.name])} onChange={(event) => setField(field.name, event.target.checked)} className="h-5 w-5 accent-[#2f6fed]" />
              ) : (
                <input type={field.type ?? "text"} value={String(form[field.name] ?? "")} onChange={(event) => setField(field.name, field.type === "number" ? Number(event.target.value) : event.target.value)} required={field.required} className="h-11 w-full rounded-lg border border-[#dfe6ee] px-3 outline-none focus:border-[#2f6fed]" />
              )}
            </label>
          ))}
        </div>
        <button className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#17202a] px-5 py-3 font-bold text-white transition hover:bg-[#2f6fed]">
          {editingId ? <Save size={18} /> : <Plus size={18} />}
          {editingId ? "Save changes" : "Add record"}
        </button>
        <p className="mt-3 text-sm text-[#657184]">{message}</p>
      </motion.form> : null}

      <section className="rounded-lg bg-white p-5 soft-shadow">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-64 flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 text-[#657184]" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records..." className="h-11 w-full rounded-lg border border-[#dfe6ee] pl-10 pr-3 outline-none focus:border-[#2f6fed]" />
          </div>
          <button onClick={loadRows} className="inline-flex items-center gap-2 rounded-lg border border-[#dfe6ee] px-4 py-2 font-bold hover:border-[#2f6fed]">
            <RefreshCw size={17} />
            Refresh
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-[#dfe6ee] px-4 py-2 font-bold hover:border-[#13a673]">
            <Download size={17} />
            CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#dfe6ee] text-sm text-[#657184]">
                {config.columns.map((column) => (
                  <th key={column.key} className="py-3 pr-4 font-black">
                    <button type="button" onClick={() => toggleSort(column.key)} className="font-black hover:text-[#2f6fed]">
                      {column.label}{sort?.key === column.key ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
                {!config.readOnly ? <th className="py-3 pr-4 font-black">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-6 text-[#657184]" colSpan={config.columns.length + (config.readOnly ? 0 : 1)}>Loading...</td></tr>
              ) : pageRows.map((row) => (
                <motion.tr key={String(row.id)} whileHover={{ backgroundColor: "#f6f8fb" }} className="border-b border-[#edf1f5]">
                  {config.columns.map((column) => (
                    <td key={column.key} className="max-w-56 truncate py-3 pr-4 text-sm">{String(row[column.key] ?? "-")}</td>
                  ))}
                  {!config.readOnly ? <td className="py-3 pr-4">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => edit(row)} className="grid h-9 w-9 place-items-center rounded-lg border border-[#dfe6ee] hover:border-[#2f6fed]" aria-label="Edit">
                        <Edit3 size={16} />
                      </button>
                      <button type="button" onClick={() => void remove(row)} className="grid h-9 w-9 place-items-center rounded-lg border border-[#dfe6ee] text-[#ff6b5f] hover:border-[#ff6b5f]" aria-label="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td> : null}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm text-[#657184]">
          <span>Page {page} of {totalPages} · {sortedRows.length} records</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-[#dfe6ee] px-3 py-2 font-bold">Prev</button>
            <button type="button" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-lg border border-[#dfe6ee] px-3 py-2 font-bold">Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}
