import { useRef, useState } from 'react';
import { ScanLine, Loader2, Upload, AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { Book } from '@/lib/supabase';

export type ScanResult = {
  title: string;
  author: string;
  borrower_name: string | null;
  borrower_roll: string | null;
};

interface Props {
  onAddBooks: (books: ScanResult[]) => Promise<void>;
}

const FILE_TYPES = 'image/jpeg,image/png,image/webp,image/heic,image/heif';

export default function ScannerUpload({ onAddBooks }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setSuccess(null);

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image is too large. Please use a file under 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      setScanning(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/gemini-scan`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ imageData: dataUrl }),
          }
        );
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body?.error || 'Scanning failed. Please try again.');
        }
        const entries: ScanResult[] = (body.entries ?? []).map(
          (e: { title: string; author: string; borrowerName: string | null; borrowerRoll: string | null }) => ({
            title: e.title,
            author: e.author,
            borrower_name: e.borrowerName,
            borrower_roll: e.borrowerRoll,
          })
        );
        if (entries.length === 0) {
          setError('No book entries were found in this image. Try a clearer photo.');
          return;
        }
        await onAddBooks(entries);
        setSuccess(`Added ${entries.length} ${entries.length === 1 ? 'book' : 'books'} to the catalog.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Scanning failed. Please try again.');
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setPreview(null);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
            <ScanLine className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">AI Paper-to-Digital Scanner</h2>
            <p className="text-xs text-slate-500">
              Upload a book cover or a handwritten register page — AI extracts the entries
            </p>
          </div>
        </div>
        {preview && !scanning && (
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>

      <div className="p-5">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Uploaded scan"
              className="max-h-52 w-full rounded-lg object-contain border border-slate-200 bg-slate-50"
            />
            {scanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-white/80">
                <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                <p className="text-sm font-medium text-slate-600">Reading entries with AI…</p>
              </div>
            )}
          </div>
        ) : (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragOver
                ? 'border-teal-400 bg-teal-50'
                : 'border-slate-300 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={FILE_TYPES}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm text-slate-500">
              <Upload className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium text-slate-700">
              Click to upload or drag & drop
            </span>
            <span className="text-xs text-slate-400">
              Book cover or handwritten register · JPG, PNG, WebP · max 10 MB
            </span>
          </label>
        )}

        {scanning && !preview && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-teal-600" /> Reading entries with AI…
          </div>
        )}
      </div>
    </div>
  );
}
