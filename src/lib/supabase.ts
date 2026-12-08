import { createClient } from '@supabase/supabase-js';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: 'Available' | 'Issued' | string;
  borrower_name: string | null;
  borrower_roll: string | null;
  issued_at: string | null;
  source: string;
  created_at: string;
}

export interface Student {
  id: string;
  name: string;
  roll: string;
  department: string | null;
  created_at: string;
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Book[];
}

export async function addBooks(
  books: Array<Pick<Book, 'title' | 'author'> & Partial<Book>>
): Promise<Book[]> {
  const rows = books.map((b) => ({
    title: b.title,
    author: b.author,
    status: b.status ?? 'Available',
    borrower_name: b.borrower_name ?? null,
    borrower_roll: b.borrower_roll ?? null,
    issued_at: b.issued_at ?? null,
    source: b.source ?? 'scanner',
  }));
  const { data, error } = await supabase.from('books').insert(rows).select();
  if (error) throw error;
  return (data ?? []) as Book[];
}

export async function fetchStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Student[];
}

export async function addStudent(student: { name: string; roll: string; department: string | null }): Promise<Student> {
  const { data, error } = await supabase.from('students').insert(student).select().maybeSingle();
  if (error) throw error;
  return data as Student;
}

export async function deleteStudent(id: string): Promise<void> {
  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteBook(id: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw error;
}

export async function updateBook(id: string, updates: Partial<Book>): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .update(updates)
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data as Book;
}
