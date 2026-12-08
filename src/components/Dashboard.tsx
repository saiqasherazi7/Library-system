import { BookOpen, CheckCircle2, BookMarked, Users, ScanLine, IndianRupee, ArrowRight } from 'lucide-react';
import type { Book } from '@/lib/supabase';
import { fineFor, daysIssued, LOAN_DAYS } from '@/lib/fines';

interface Props {
  books: Book[];
  studentCount: number;
  onNavigate: (tab: 'catalog' | 'students' | 'scanner') => void;
}

function MenuCard({
  icon,
  label,
  value,
  hint,
  accent,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>{icon}</span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900 tabular-nums">{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      </div>
      <ArrowRight className="ml-auto h-4 w-4 text-slate-300 transition-colors group-hover:text-teal-600" />
    </button>
  );
}

export default function Dashboard({ books, studentCount, onNavigate }: Props) {
  const issued = books.filter((b) => b.status === 'Issued');
  const available = books.length - issued.length;
  const overdue = issued.filter((b) => fineFor(b.issued_at) > 0);
  const totalFines = overdue.reduce((sum, b) => sum + fineFor(b.issued_at), 0);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Library Overview</h2>
        <p className="text-sm text-slate-500">Choose where to go — everything is one tap away.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MenuCard
          icon={<BookOpen className="h-5 w-5" />}
          label="Check Available Books"
          value={`${available} available`}
          hint={`of ${books.length} total in catalog`}
          accent="bg-emerald-50 text-emerald-600"
          onClick={() => onNavigate('catalog')}
        />
        <MenuCard
          icon={<BookMarked className="h-5 w-5" />}
          label="Borrowed Books"
          value={`${issued.length} issued`}
          hint={overdue.length > 0 ? `${overdue.length} overdue` : 'all on time'}
          accent="bg-amber-50 text-amber-600"
          onClick={() => onNavigate('catalog')}
        />
        <MenuCard
          icon={<BookOpen className="h-5 w-5" />}
          label="Total Books"
          value={`${books.length}`}
          hint="in the full catalog"
          accent="bg-teal-50 text-teal-600"
          onClick={() => onNavigate('catalog')}
        />
        <MenuCard
          icon={<Users className="h-5 w-5" />}
          label="Student Members"
          value={`${studentCount}`}
          hint="in the directory"
          accent="bg-indigo-50 text-indigo-600"
          onClick={() => onNavigate('students')}
        />
        <MenuCard
          icon={<IndianRupee className="h-5 w-5" />}
          label="Pending Fines"
          value={`₹${totalFines}`}
          hint={`₹50 per book after ${LOAN_DAYS} days`}
          accent="bg-red-50 text-red-600"
          onClick={() => onNavigate('catalog')}
        />
        <MenuCard
          icon={<ScanLine className="h-5 w-5" />}
          label="Paper-to-Digital Scanner"
          value="Scan"
          hint="add books from a photo"
          accent="bg-sky-50 text-sky-600"
          onClick={() => onNavigate('scanner')}
        />
      </div>

      {overdue.length > 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-red-600" />
            <h3 className="text-sm font-semibold text-red-800">Overdue books — fine due</h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-red-700">
            {overdue.map((b) => (
              <li key={b.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <span>
                  <span className="font-medium">{b.title}</span> — {b.borrower_name} ({b.borrower_roll})
                </span>
                <span className="font-medium tabular-nums">
                  {daysIssued(b.issued_at)} days out · ₹{fineFor(b.issued_at)} fine
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
