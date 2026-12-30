# OrigiNate
built by nate for nate

A phone-first app for speaking better English. Social skills, character and finance can join later.

- **Say it better:** enter something you usually say and get casual, professional and eloquent versions, with tips.
- **Speak:** talk for a minute on a prompt and see a sharper version of what you said.
- **Phrases:** good wordings you save come back on a schedule until you use them for real.

## Set up

1. **Supabase:** create a project and run [`supabase/migrations`](supabase/migrations) in its SQL editor. In Authentication > URL Configuration, set the Site URL to the app's address and add `<address>/auth/callback` as a redirect URL. Keep "Confirm email" on: it's what proves an address on the AI allow list is really yours.
2. **Claude:** create an API key in the [Claude Console](https://platform.claude.com/settings/keys).
3. **Settings:** fill in the values described in [`.env.example`](.env.example), in `.env.local` on a computer or in the host's environment variables.
4. **Phone:** open the app in the browser and choose "Add to Home Screen".

## Accounts

Each account sees only its own data. Supabase's built-in email sender only writes to members of your Supabase organization, so sign up with that address first. For more accounts, use Authentication > Users > Add user in the Supabase dashboard, or connect your own email sender (custom SMTP) to let the sign-in page confirm any address. Only emails in `ALLOWED_EMAILS` can use the AI features, and one entry also covers `+tag` addresses such as `you+work@example.com`. A forgotten password is reset from the Supabase dashboard.

## Develop

```
npm install
npm run dev
npm test
npm run typecheck
```

`lib/ai.ts` holds the coaching instructions and `lib/schedule.ts` the review timing. The `area` column on each table is where new subjects plug in. No audio is stored, but the browser's speech recognition may send it to Apple or Google to transcribe.
