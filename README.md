# Student Hub

Mobile-friendly student workspace published with GitHub Pages.

## Features
- Study planner and focus timer
- Assignment and deadline tracker
- Practice quiz and flashcards
- Student budget and expense tracker (Zambian kwacha)
- Personal goals and subject list
- Scholarship and opportunity starting points
- Student account with supported cloud sync
- Local saving plus JSON backup and restore
- Installable app shell and offline caching
- AI Study Tutor integration (requires the Supabase Edge Function and private OpenAI API key to be configured)

## Open the app
https://hildahmwale03-maker.github.io/Student-hub-/

## Data and privacy notes
- Without signing in, app data is saved in browser storage on the device you use.
- When signed in, supported app data is designed to sync through the project's Supabase database. Keep a separate backup of important information.
- Use Profile → Back up my data before changing devices.
- Offline mode caches the app shell; account sync, AI tutoring and external links need an internet connection.
- The AI tutor sends questions to the OpenAI API through an authenticated Supabase Edge Function. Its private API key must stay in Supabase Function Secrets and must never be placed in this public repository.
- AI API usage is billed separately from a ChatGPT subscription. Configure a small usage budget before enabling the tutor for students.
- Scholarship and job links are starting points, not verified listings. Check eligibility and deadlines with the provider and beware of fees or scams.

## Deployment
GitHub Actions deploys the root of the main branch to GitHub Pages.

## AI tutor setup
Follow [the AI tutor setup guide](supabase/AI_TUTOR_SETUP.md). The function source is in `supabase/functions/student-ai/index.ts`.
