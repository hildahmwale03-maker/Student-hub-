# Student Hub AI Tutor setup

The app's AI tutor uses an authenticated Supabase Edge Function. The OpenAI API key must remain in Supabase Function Secrets and must never be added to the public website or GitHub.

## Deploy the function

1. Open the Supabase project dashboard for this project.
2. Select Edge Functions.
3. Choose Deploy a new function, then Via Editor.
4. Name the function exactly `student-ai`.
5. Replace the editor's starter code with the contents of `supabase/functions/student-ai/index.ts` in this repository.
6. Deploy the function. The project config sets JWT verification to true.

## Add the OpenAI API key

1. Create an API key in the OpenAI Platform for a project with API billing enabled.
2. In Supabase, open Edge Function Secrets.
3. Add a secret named `OPENAI_API_KEY` and paste the key as its value.
4. Save. Do not put the key in GitHub, the app's HTML, or a chat message.

The function uses the OpenAI Responses API with `gpt-6-luna`, limits each response to 700 output tokens, and sends `store: false`. API usage is billed separately from a ChatGPT subscription. Set a small usage budget or spend limit in the OpenAI Platform before allowing students to use the tutor.

## Use the tutor

Students must sign in to Student Hub first. The chat is kept in page memory while the page stays open; it is not currently saved as a permanent chat history. The function validates the user's Supabase session before making an AI request.

## Troubleshooting

- `AI tutor is not connected yet`: add the `OPENAI_API_KEY` secret in Supabase.
- `AI service key was rejected`: check that the secret contains a valid API key from the OpenAI Platform.
- `Please sign in`: sign in through the Student Hub Profile screen.
- If the function cannot be found, confirm its deployed name is exactly `student-ai`.
