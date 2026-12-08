import { useEffect, useMemo, useState } from 'react';
import { Library, BookOpen, CheckCircle2, BookMarked, Home, Search, Loader2, AlertCircle, RefreshCw, Users } from 'lucide-react';
import Dashboard from '@/components/Dashboard';
import ScannerUpload, { type ScanResult } from '@/components/ScannerUpload';
import AddBookForm from '@/components/AddBookForm';
import IssueModal from '@/components/IssueModal';
import StudentDirectory from '@/components/StudentDirectory';
import { fetchBooks, fetchStudents, addBooks, updateBook, addStudent, type Book, type Student } from '@/lib/supabase';
import { fineFor, daysOverdue, LOAN_DAYS } from '@/lib/fines';

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
        {icon}
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900 tabular-nums">{value}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ book: Book; mode: 'issue' | 'return' } | null>(null);
  const [rowBusy, setRowBusy] = useState<string | null>(null);
  const [tab, setTab] = useState<'home' | 'catalog' | 'students'>('home');
  const [scannerVisible, setScannerVisible] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);

  const load = async () => {
    setLoadError(null);
    try {
      setBooks(await fetchBooks());
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load the catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    fetchStudents()
      .then(setStudents)
      .catch(() => undefined);
  }, []);

  const total = books.length;
  const issued = books.filter((b) => b.status === 'Issued').length;
  const available = total - issued;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.borrower_name ?? '').toLowerCase().includes(q) ||
        (b.borrower_roll ?? '').toLowerCase().includes(q)
    );
  }, [books, search]);

  const handleScanAdd = async (entries: ScanResult[]) => {
    const added = await addBooks(entries);
    setBooks((prev) => [...prev, ...added]);
  };

  const handleAddBook = async (book: Pick<Book, 'title' | 'author'>) => {
    const added = await addBooks([{ ...book, source: 'manual' }]);
    setBooks((prev) => [...prev, ...added]);
  };

  const handleSubmitModal = async (name: string, roll: string) => {
    if (!modal) return;
    const { book, mode } = modal;
    const updates =
      mode === 'issue'
        ? { status: 'Issued', borrower_name: name, borrower_roll: roll, issued_at: new Date().toISOString() }
        : { status: 'Available', borrower_name: null, borrower_roll: null, issued_at: null };
    const updated = await updateBook(book.id, updates);
    setBooks((prev) => prev.map((b) => (b.id === book.id ? updated : b)));
    if (mode === 'issue') {
      try {
        await addStudent({ name, roll, department: null });
      } catch {
        // Student already exists — that's fine
      }
    }
    setModal(null);
  };

  const openModal = (book: Book) => {
    setModal({ book, mode: book.status === 'Issued' ? 'return' : 'issue' });
  };

  const navigate = (next: 'home' | 'catalog' | 'students' | 'scanner') => {
    if (next === 'scanner') {
      setTab('catalog');
      setScannerVisible(true);
    } else {
      setTab(next);
    }
  };

  const refresh = async () => {
    setRowBusy('refresh');
    await load();
    setRowBusy(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
            <Library className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">College Library</h1>
            <p className="text-xs text-slate-500">Catalog & circulation management</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:w-fit">
          <button
            onClick={() => setTab('home')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
              tab === 'home' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Home className="h-4 w-4" /> Home
          </button>
          <button
            onClick={() => setTab('catalog')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
              tab === 'catalog' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="h-4 w-4" /> Catalog
          </button>
          <button
            onClick={() => setTab('students')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
              tab === 'students' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4" /> Students
          </button>
        </nav>

        {tab === 'home' && (
          <Dashboard books={books} studentCount={students.length} onNavigate={navigate} />
        )}

        {tab === 'catalog' && (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label="Total Books"
                value={total}
                icon={<BookOpen className="h-5 w-5" />}
                accent="bg-teal-50 text-teal-600"
              />
              <StatCard
                label="Available Books"
                value={available}
                icon={<CheckCircle2 className="h-5 w-5" />}
                accent="bg-emerald-50 text-emerald-600"
              />
              <StatCard
                label="Issued Books"
                value={issued}
                icon={<BookMarked className="h-5 w-5" />}
                accent="bg-amber-50 text-amber-600"
              />
            </section>
            <AddBookForm onAddBook={handleAddBook} />
            {scannerVisible && <ScannerUpload onAddBooks={handleScanAdd} />}
          </>
        )}

        {tab === 'students' && <StudentDirectory books={books} />}

        <section
          className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${
            tab === 'catalog' ? '' : 'hidden'
          }`}
        >
          <div className="flex flex-col gap-3 px-5 py-4 border-b border-slate-100 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold">Book Catalog</h2>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, author, borrower…"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
              <button
                onClick={refresh}
                disabled={rowBusy === 'refresh'}
                className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50 transition-colors"
                aria-label="Refresh catalog"
                title="Refresh"
              >
                <RefreshCw className={`h-4 w-4 ${rowBusy === 'refresh' ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loadError ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="text-sm text-red-600">{loadError}</p>
              <button
                onClick={refresh}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 px-6 py-14 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-teal-600" /> Loading catalog…
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">
                {search ? 'No books match your search.' : 'The catalog is empty. Add books above.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3 font-medium">Book Title</th>
                    <th className="px-5 py-3 font-medium">Author</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Borrower</th>
                    <th className="px-5 py-3 font-medium">Fine</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((book) => {
                    const isIssued = book.status === 'Issued';
                    const overdueDays = isIssued ? daysOverdue(book.issued_at) : 0;
                    const fine = isIssued ? fineFor(book.issued_at) : 0;
                    return (
                      <tr key={book.id} className="transition-colors hover:bg-slate-50">
                        <td className="max-w-[260px] px-5 py-3.5 font-medium text-slate-900">
                          <span className="line-clamp-2">{book.title}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{book.author}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              isIssued
                                ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200'
                                : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isIssued ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                            />
                            {book.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {isIssued && book.borrower_name ? (
                            <div className="leading-tight">
                              <p>{book.borrower_name}</p>
                              <p className="text-xs text-slate-400">{book.borrower_roll}</p>
                            </div>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {isIssued ? (
                            overdueDays > 0 ? (
                              <div className="leading-tight text-right sm:text-left">
                                <span className="font-medium text-red-600 tabular-nums">₹{fine} fine</span>
                                <p className="text-xs text-red-400">{overdueDays} days overdue</p>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">on time</span>
                            )
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => openModal(book)}
                            disabled={rowBusy === book.id}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                              isIssued
                                ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 hover:bg-amber-100'
                                : 'bg-teal-600 text-white hover:bg-teal-700'
                            }`}
                          >
                            {rowBusy === book.id ? 'Saving…' : isIssued ? 'Return' : 'Issue'}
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
      </main>

      {modal && (
        <IssueModal
          book={modal.book}
          mode={modal.mode}
          onClose={() => setModal(null)}
          onSubmit={handleSubmitModal}
        />
      )}
    </div>
  );
}
