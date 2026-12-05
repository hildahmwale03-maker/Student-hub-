# Student Hub — Supabase setup

The existing GitHub Pages app remains a static website. Supabase is an additional service for student authentication and cloud data; it does not replace GitHub Pages or remove the current app.

## 1. Create a Supabase project

1. Open https://supabase.com and sign in.
2. Create a new project named **Student Hub**.
3. Save the database password somewhere secure.
4. Wait until the project is ready.

## 2. Create the database tables and security rules

1. In the Supabase dashboard, open **SQL Editor**.
2. Choose **New query**.
3. Open this repository's `supabase/schema.sql`, copy the entire file, and paste it into the SQL Editor.
4. Run the query.
5. Confirm that the four tables exist: `student_profiles`, `student_budgets`, `student_expenses`, and `student_opportunities`.

The schema enables Row Level Security (RLS) and restricts each signed-in student to their own rows. Do not disable RLS.

## 3. Connect the browser app

1. In Supabase, open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard version).
2. Copy the Project URL.
3. Copy the publishable/anon public key. It is intended for browser use when RLS is correctly enabled.
4. In GitHub, open `index.html` and choose Edit.
5. Find these two constants near the Supabase script:
   ```js
   const SUPABASE_URL='YOUR_SUPABASE_PROJECT_URL';
   const SUPABASE_ANON_KEY='YOUR_SUPABASE_ANON_PUBLIC_KEY';
   ```
6. Replace only the quoted placeholder values with your Project URL and publishable/anon key, then commit the change.

**Never put a Supabase service_role key, secret key, database password, or other private credential in `index.html` or any public GitHub file.**

## 4. Configure authentication URLs

In Supabase **Authentication → URL Configuration**:

- Set the Site URL to your published GitHub Pages address.
- Add that same address to the Redirect URLs allow list.
- For this repository the expected Pages address is `https://hildahmwale03-maker.github.io/Student-hub-/`, provided GitHub Pages is enabled for the `main` branch and repository root.
- Keep email confirmation enabled if you want students to verify their email addresses.

If you use password reset links, ensure the Pages URL is in the Redirect URLs allow list.

## 5. Publish and test

1. In GitHub, open **Settings → Pages**.
2. Confirm deployment is from branch `main`, folder `/(root)`.
3. Open the published app and refresh it. The service worker cache was versioned so the updated app shell can replace the older cached copy.
4. Test creating an account with an email address you control, confirm the email if prompted, sign in, sign out, and request a password reset.

## Current implementation status

- The existing Student Hub site and its previous files are preserved. A pre-change copy is in `backups/index-before-supabase.html`.
- Budget entries now have an Edit action; users can continue changing the budget limit and adding/deleting expenses.
- The Opportunities screen now lets a student save an opportunity, record provider/deadline/link/notes, search saved opportunities, and track application status.
- Student account sign-up, sign-in, password reset, and sign-out controls are present, but they remain inactive until the Project URL and public key are configured.
- The SQL schema prepares secure cloud tables. Existing browser-only budgets, tasks, goals, subjects, and saved opportunities are not automatically migrated to Supabase yet; keep using the in-app backup feature until cloud sync is implemented and tested.
- A live AI tutor is not configured by these changes. It requires a separate secure server-side service; never place an AI provider secret key in this public repository.

## Safety checklist

- Do not share passwords, database passwords, service_role keys, or secret keys in chat.
- Only use the publishable/anon key in the browser.
- Keep RLS enabled and test with two different student accounts to confirm they cannot see each other's records.
