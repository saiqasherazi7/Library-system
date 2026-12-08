/*
# Create students table for the member directory

1. New Tables
- `students`: one row per library member.
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) - student's full name
  - `roll` (text, not null, unique) - roll number used to issue books
  - `department` (text, nullable) - department or course
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `students`.
- Single-tenant, no-sign-in app: the directory is intentionally shared.
- Grant SELECT, INSERT, DELETE on `students` to `anon` and `authenticated` (no UPDATE needed by the app).
- Four separate policies (select/insert/update/delete) scoped to `TO anon, authenticated`.
3. Seed data
- Seed the students already referenced as borrowers in the `books` table.
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  roll text NOT NULL UNIQUE,
  department text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON students TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view students" ON students;
CREATE POLICY "Anyone can view students"
ON students FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can add students" ON students;
CREATE POLICY "Anyone can add students"
ON students FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update students" ON students;
CREATE POLICY "Anyone can update students"
ON students FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can remove students" ON students;
CREATE POLICY "Anyone can remove students"
ON students FOR DELETE
TO anon, authenticated
USING (true);

INSERT INTO students (name, roll, department) VALUES
  ('Ananya Sharma', '21CS1042', 'Computer Science'),
  ('Rohan Verma', '22EE2107', 'Electrical Engineering'),
  ('Priya Nair', '21PH3015', 'Physics'),
  ('Karan Mehta', '22EC1178', 'Electronics & Communication');
