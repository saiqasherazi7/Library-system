import { useState } from 'react';
import { Plus, X, Loader2, AlertCircle } from 'lucide-react';
import { addBooks, type Book } from '@/lib/supabase';

interface Props {
  onAddBook: (book: Pick<Book, 'title' | 'author'>) => Promise<void>;
}

export default function AddBookForm({ onAddBook }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      setError('Please enter both the book title and author.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onAddBook({ title: title.trim(), author: author.trim() });
      setTitle('');
      setAuthor('');
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the book. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <div>
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-5 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:border-teal-400 hover:bg-teal-50/50 hover:text-teal-700"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-white">
            <Plus className="h-4 w-4" />
          </span>
          Add a book manually
        </button>
        {done && (
          <p className="mt-2 text-center text-sm text-emerald-600">Book added to the catalog.</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-900">Add a Book</h2>
        <button
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            autoFocus
          />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Adding…' : 'Add Book'}
          </button>
        </div>
        {error && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </form>
    </div>
  );
}
