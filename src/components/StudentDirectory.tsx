import { useEffect, useMemo, useState } from 'react';
import { Users, UserPlus, Search, Trash2, Loader2, AlertCircle, GraduationCap, BookMarked } from 'lucide-react';
import {
  fetchStudents,
  addStudent,
  deleteStudent,
  type Student,
} from '@/lib/supabase';

interface Props {
  books: Array<{ borrower_roll: string | null; status: string }>;
}

export default function StudentDirectory({ books }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [department, setDepartment] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents()
      .then(setStudents)
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'Could not load students.'))
      .finally(() => setLoading(false));
  }, []);

  const issuedRolls = useMemo(
    () =>
      new Set(
        books
          .filter((b) => b.status === 'Issued' && b.borrower_roll)
          .map((b) => b.borrower_roll!.toLowerCase())
      ),
    [books]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.roll.toLowerCase().includes(q) ||
        (s.department ?? '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !roll.trim()) {
      setFormError('Please enter both a name and a roll number.');
      return;
    }
    if (students.some((s) => s.roll.toLowerCase() === roll.trim().toLowerCase())) {
      setFormError('A student with this roll number is already in the directory.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const added = await addStudent({
        name: name.trim(),
        roll: roll.trim(),
        department: department.trim() || null,
      });
      setStudents((prev) => [...prev, added]);
      setName('');
      setRoll('');
      setDepartment('');
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not add the student. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (student: Student) => {
    if (issuedRolls.has(student.roll.toLowerCase())) {
      alert(
        `${student.name} has book(s) still issued. Ask them to return the books before removing them from the directory.`
      );
      return;
    }
    if (!window.confirm(`Remove ${student.name} (${student.roll}) from the directory?`)) return;
    setRemoving(student.id);
    try {
      await deleteStudent(student.id);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not remove the student. Please try again.');
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-sm text-slate-500 shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" /> Loading students…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
        <AlertCircle className="h-8 w-8 text-red-500" />
        <p className="text-sm text-red-600">{loadError}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-col gap-3 px-5 py-4 border-b border-slate-100 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold">Student Members</h2>
            <p className="text-xs text-slate-500">{students.length} registered in the directory</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students…"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Student</span>
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="px-5 py-4 bg-slate-50 border-b border-slate-100">
          <div className="grid gap-3 sm:grid-cols-[1fr_150px_1fr_auto]">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Student name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              autoFocus
            />
            <input
              type="text"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="Roll number"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Department (optional)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {saving ? 'Adding…' : 'Add'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormError(null);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
          {formError && <p className="mt-2 text-sm text-red-600">{formError}</p>}
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <GraduationCap className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">
            {search ? 'No students match your search.' : 'No students in the directory yet. Add one above.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Roll Number</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Books Out</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((student) => {
                const hasIssued = issuedRolls.has(student.roll.toLowerCase());
                return (
                  <tr key={student.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{student.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{student.roll}</td>
                    <td className="px-5 py-3.5 text-slate-600">{student.department ?? '—'}</td>
                    <td className="px-5 py-3.5">
                      {hasIssued ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                          <BookMarked className="h-3 w-3" /> Issued
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleRemove(student)}
                        disabled={removing === student.id}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 transition-colors"
                        aria-label={`Remove ${student.name}`}
                        title={hasIssued ? 'Student has issued books' : 'Remove student'}
                      >
                        {removing === student.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
