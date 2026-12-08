/*
# Create books table for College Library Management

1. New Tables
- `books`: one row per catalog book.
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) - book title
  - `author` (text, not null) - book author
  - `status` (text, not null, default 'Available') - either 'Available' or 'Issued'
  - `borrower_name` (text, nullable) - name of the student who borrowed the book
  - `borrower_roll` (text, nullable) - roll number of the student who borrowed the book
  - `issued_at` (timestamptz, nullable) - when the book was issued
  - `created_at` (timestamptz, default now())
  - `source` (text, not null, default 'manual') - how the record was added: 'manual' or 'scanner'
2. Security
- Enable RLS on `books`.
- This is a single-tenant, no-sign-in app: the catalog is intentionally shared.
- Grant SELECT, INSERT, UPDATE, DELETE on `books` to `anon` and `authenticated`.
- Add four separate policies (select/insert/update/delete) scoped to `TO anon, authenticated`.
3. Seed data
- Insert 8 realistic college engineering and science textbooks with a mix of Available/Issued statuses.
*/

CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  status text NOT NULL DEFAULT 'Available',
  borrower_name text,
  borrower_roll text,
  issued_at timestamptz,
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON books TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view books" ON books;
CREATE POLICY "Anyone can view books"
ON books FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can add books" ON books;
CREATE POLICY "Anyone can add books"
ON books FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update books" ON books;
CREATE POLICY "Anyone can update books"
ON books FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can remove books" ON books;
CREATE POLICY "Anyone can remove books"
ON books FOR DELETE
TO anon, authenticated
USING (true);

INSERT INTO books (title, author, status, borrower_name, borrower_roll, issued_at) VALUES
  ('Introduction to Algorithms', 'Thomas H. Cormen', 'Issued', 'Ananya Sharma', '21CS1042', now() - interval '3 days'),
  ('Engineering Mechanics: Statics', 'Russell C. Hibbeler', 'Available', NULL, NULL, NULL),
  ('Fundamentals of Electric Circuits', 'Matthew N. O. Sadiku', 'Issued', 'Rohan Verma', '22EE2107', now() - interval '1 week'),
  ('Organic Chemistry, 9th Edition', 'Leroy G. Wade', 'Available', NULL, NULL, NULL),
  ('University Physics with Modern Physics', 'Hugh D. Young', 'Issued', 'Priya Nair', '21PH3015', now() - interval '2 days'),
  ('Linear Algebra and Its Applications', 'Gilbert Strang', 'Available', NULL, NULL, NULL),
  ('Microelectronic Circuits (Oxford Series)', 'Adel S. Sedra', 'Issued', 'Karan Mehta', '22EC1178', now() - interval '5 days'),
  ('Molecular Biology of the Cell', 'Bruce Alberts', 'Available', NULL, NULL, NULL);
