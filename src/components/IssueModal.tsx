import { useEffect, useState } from 'react';
import { X, UserPlus, BookOpen, RotateCcw } from 'lucide-react';
import type { Book } from '@/lib/supabase';

interface Props {
  book: Book | null;
  mode: 'issue' | 'return';
  onClose: () => void;
  onSubmit: (studentName: string, rollNumber: string) => Promise<void>;
}

export default function IssueModal({ book, mode, onClose, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!book) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'issue') {
      if (!name.trim() || !roll.trim()) {
        setError('Please enter both the student name and roll number.');
        return;
      }
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(name.trim(), roll.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between px-6 pt-6">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                mode === 'issue' ? 'bg-teal-50 text-teal-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              {mode === 'issue' ? <UserPlus className="h-5 w-5" /> : <RotateCcw className="h-5 w-5" />}
            </span>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {mode === 'issue' ? 'Issue Book' : 'Return Book'}
              </h3>
              <p className="flex items-center gap-1.5 text-sm text-slate-500">
                <BookOpen className="h-3.5 w-3.5" />
                {book.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'return' ? (
          <div className="px-6 py-6">
            <p className="text-sm text-slate-600">
              This book is currently issued to{' '}
              <span className="font-medium text-slate-900">{book.borrower_name}</span>{' '}
              <span className="text-slate-400">({book.borrower_roll})</span>. Mark it as returned?
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          {mode === 'issue' && (
            <>
              <div>
                <label htmlFor="student-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Student Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="roll-number" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Roll Number
                </label>
                <input
                  id="roll-number"
                  type="text"
                  value={roll}
                  onChange={(e) => setRoll(e.target.value)}
                  placeholder="e.g. 21CS1042"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Saving…' : mode === 'issue' ? 'Issue Book' : 'Mark Returned'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
