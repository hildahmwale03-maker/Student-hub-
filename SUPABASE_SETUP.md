# Student Hub — Supabase setup

Supabase provides student accounts and cloud data for the Student Hub website. GitHub Pages continues to host the app.

## 1. Existing project

This repository is already connected in its browser code to the Student Hub Supabase project. The public publishable key in index.html is intended for browser use; it is not a service-role or secret key.

Project dashboard: https://supabase.com/dashboard/project/dqznwrrxiflmvgacxdvh

Never put a service_role key, secret key, database password, or OpenAI API key in this public repository.

## 2. Database and security

For a fresh setup, open Supabase → SQL Editor and run the complete supabase/schema.sql file. It creates the profile, budget, expense, opportunity and full-app sync tables, enables Row Level Security, and restricts each student's records to their own account.

The separate supabase/full_app_sync.sql file is retained as a small migration for older installations that already ran the original schema. It is safe to run if the student_app_data table has not yet been created.

Do not disable Row Level Security. Do not expose private database credentials.

## 3. Authentication URL settings

In Supabase → Authentication → URL Configuration, confirm:

- Site URL: https://hildahmwale03-maker.github.io/Student-hub-/
- Redirect URL allow list includes the same address.

Email confirmation may be enabled. If enabled, a new student must open the confirmation link sent to their email before they can sign in.

## 4. AI Study Tutor

The AI tutor calls the Supabase Edge Function named student-ai. Its source is supabase/functions/student-ai/index.ts, and the deployment instructions are in supabase/AI_TUTOR_SETUP.md.

The function requires a signed-in student and reads the private OPENAI_API_KEY from Supabase Function Secrets. Never paste that key into GitHub, the app HTML, or a chat message. API usage is billed separately from a ChatGPT subscription; keep a low spend limit and monitor usage.

## 5. Testing before public launch

Test the app on a real phone:

1. Create an account and confirm its email if prompted.
2. Sign in, add a test task and a test budget entry, then sign out and back in.
3. Sign in to the same account on a second device and confirm supported data appears there.
4. Ask the AI tutor a simple question while signed in.
5. Test with a separate account to ensure one student cannot see another student's information.
6. Keep an in-app JSON backup of important data.

Without signing in, app data stays in that browser on that device. Cloud sync, AI tutoring and external links require an internet connection.

## 6. Publishing

GitHub Actions deploys the root of the main branch to GitHub Pages. The live app is:

https://hildahmwale03-maker.github.io/Student-hub-/

The app includes a sitemap, robots.txt, privacy policy, terms, about and contact pages. Google indexing and AdSense approval are separate Google processes and are not guaranteed by deployment.