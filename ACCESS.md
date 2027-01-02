# TaxHub access control

Guides, calculators and other public tools stay available without sign-in. Guest saves stay in their existing browser storage. Account favorites, saved scenarios, job offer reports, accountant quotes and checklist progress belong to the verified account that saved them. Account administrators can grant or revoke administrator access. They use the same owner-only access rules as members for saved records.

## Configure account sign-in

1. Create or select a Supabase project and apply the migrations in `supabase/migrations`.
2. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` as server environment variables for Next.js. Use the project URL and publishable key from the project dashboard. TaxHub uses the signed-in user's session with row-level security. It does not require a service-role key.
3. Enable email sign-in and configure the Magic Link email template to display the six-digit `{{ .Token }}`. Configure a production SMTP sender to deliver login codes, then verify sign-in using a real mailbox in the deployed environment.
4. Sign in to TaxHub with the intended first administrator account and copy its account ID. As the database project owner, insert that UUID into `taxhub_private.admins(user_id)` in the Supabase SQL editor. Future administrator assignments can be made from TaxHub's account panel. Review administrator membership when someone leaves.

## Control production publication

- Keep Netlify connected to the GitHub `main` branch. Limit updates to that branch to authorized GitHub repository administrators with an active ruleset. Leave contributor work on separate branches and pull requests.
- Keep Netlify auto-publishing disabled when production needs an explicit approval. Grant production publish permissions only to the authorized Netlify owner or release managers. Review team roles and existing deploy hooks. A deploy hook can bypass the Git review workflow if its URL is exposed.
- After approving the production release, verify the live revision from `/deployment.json`. Verify a guest can open public tools and use two accounts to check that neither can see the other's favorites or other saved records. Confirm a member receives HTTP 403 when attempting an administrative action.
