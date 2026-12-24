# Version 8 · Dashboard and AI costs

For the existing Vercel project, upload the entire extracted contents to your existing repository root, including dashboard.js and build.mjs. Keep Production variables and the existing Supabase table. No reset, provider admin keys or SQL changes are needed. Verify the four tabs after deployment.

Trend shows settled snapshots and the selected day's rank changes. Tap a calendar day to open a round. Awards are provisional until the last day is settled. Secondary awards require 1 graded selection in practice and 10 in official play. Best Analyst requires a valid 0–100 probability on every graded pick. Missing historical confidence is never guessed. Voids and passes do not count. Markets filters broad categories and individual lines. Use the final report print button after all rounds settle.

Costs logs token and search counts reported to the browser for independent searches starting in V8. The estimate uses reference USD rates per million tokens (GPT-5 mini 0.25 input, 0.025 cached, 2 output; Claude Sonnet 4.6 3 input, 0.30 cache read, 3.75 cache write, 15 output), plus 0.01 per recorded search. Actual charges must be entered manually from the two providers' usage reports. Use daily project-specific costs, including retries, rather than total prepaid deposits. Blank means unknown. Estimates and confirmed expenses are separate. Download the expense CSV before resetting practice. API fees are real and do not affect the virtual standings.

Daily schedule, Asia/Ulaanbaatar. 09:00 review finished results. 10:00 research fixtures. 20:00 lock picks and run both searches. 20:15 reveal. 20:15 to 20:59 verify prices. Eligible kickoffs from 21:00 to 20:59 the following day. Timer is advisory. A reminder does not run searches or place bets.

# Pairform 8.0 for Vercel

The three-player test and official competition now start at $60 per participant. Existing net results are retained and balances recalculate on the new basis. Classic remains separate at $300 per strategy.
## Test period and official reset

New and short existing challenges open in 5-day test mode. Pick 3 days instead in Competition setup if you prefer. Existing challenges with records beyond Day 5 remain 30-day challenges. Saved test results stay visible until you choose to start the official competition. Nothing resets on a timer.

After practice, wait for Cloud saved and optionally export your test results. Choose Reset & start 30-day competition and confirm. This creates a new empty cloud revision, even if you have locked picks. Previous database revisions remain stored. The button affects the three-player challenge only. Balances, scores and all statistics start fresh. Day 1 defaults to today's Ulaanbaatar date. Adjust the date before locking your first pick if needed. Refresh any other open devices after resetting. The same button can restart an official competition with confirmation. API charges are unaffected by a reset.


## Upgrade the existing Vercel project

Extract and upload the ZIP contents to the existing repository root, preserving folders. Commit to the production branch. Keep the existing Supabase schema, environment variables and build settings. No new SQL or football API key is required. Wait for Ready and refresh the page.

Choose the correct start date before locking. The day runs from 21:00 Ulaanbaatar through 20:59 the next day. Search is available for a round starting within 24 hours or already in progress. It excludes kickoff times that have passed. Lock your picks and launch both searches at 20:00. New rounds reveal automatically in the open app at 20:15 Ulaanbaatar once all three have submitted. If a response is missing, wait, retry or mark it missed. This is a UI timer using device time, not server-enforced secrecy. Earlier locked rounds keep the original behavior. Refresh to load changes from another device.

Enter only your own markets, choose them and lock, or use Pass for me. Click Search with remaining AIs for both configured models. You can also run one at a time. Confirm paid usage and keep the page open. Calls are sequential and button-triggered. A model can pass. If a request fails the entry stays open. Retry only the missing entry. Repeated requests can cost money. Ensure Claude web search is enabled for your organization.

When revealed, check each source against the actual fixture, kickoff and odds. A matching search URL does not prove the quoted facts. The same match written differently may need separate score entries. Correct 1xBet odds as needed and enter final scores manually. Confirm Cloud saved before leaving. No live money or automated wagering is supported.

## Fresh installation

This is a separate deployment. Your original private site and database remain unchanged. No credentials or user records are in this ZIP. For an existing game, see Transfer below before entering data.

## Deploy from GitHub
1. Extract this ZIP. Use a clean repository or new project directory. Upload the extracted files and folders together. Keep package.json, vercel.json, api/, worker/ and public/ at the same level. Do not combine with the old Wrangler package or upload only public/.
2. Import the repository into Vercel. For an existing project set Root Directory to the folder with vercel.json. Select Framework Preset Other, Node.js 24.x. Disable dashboard overrides for build, install and output directory. The included vercel.json runs npm run build, serves public/ and rewrites six routes to Node functions. No third-party dependencies or Wrangler required.
3. Under Settings > Environment Variables, set PAIRFORM_PASSWORD to a new random password of at least 16 printable ASCII characters without spaces. Use secret storage. Add ONE database option below to the same environment. Use Production, and Preview only if needed. Keep preview data separate if testing.
4. Deploy or redeploy after settings change. Open the production HTTPS URL. Sign in with username pairform and your chosen password. Missing or invalid password configuration returns 503. The app is for one owner. The login allows access to all records and paid features. Keep it private.
5. Enter a draft fixture and odds, wait for Cloud saved, refresh and confirm the draft remains. For the classic tracker open /classic. A 401 means check the login. For Cloud unavailable check variables, database permissions and schema. Open /records/challenge after login to check connectivity. An empty working database returns {"rev":0}. Do not share this endpoint's data.

## A. New Supabase database
1. Create a project at https://supabase.com/dashboard. Open SQL Editor, paste the contents of supabase.sql, and run it once. Leave row level security enabled. The public schema must be exposed to the Data API.
2. Copy your project URL from Connect and the backend secret from Settings > API Keys. Use a dedicated project and a new sb_secret_ key. Do not use the publishable or anon key.
3. Set SUPABASE_URL to https://YOUR-PROJECT-REF.supabase.co with no /rest suffix. Set SUPABASE_SECRET_KEY to the sb_secret_ value. Never commit it to GitHub or prefix it with NEXT_PUBLIC_. Do not configure Cloudflare variables for this option.

## B. Cloudflare D1 in your own account
If you already have your own Pairform D1 database, you can keep its data. If creating an empty D1 database, run schema.sql in its console first. Set CF_ACCOUNT_ID to the Cloudflare account ID, CF_DATABASE_ID to the D1 UUID and CF_D1_TOKEN to a dedicated API token with D1 Edit permission limited to that account. Leave SUPABASE_URL unset. The database belonging to the original managed site does not automatically belong to your Cloudflare account.

## Transfer to an empty tracker
From the original app save a JSON backup of each tracker separately after all blind selections have been revealed. Use a fresh browser profile on the new domain. For the three-player tracker open the new site, log in and before entering any data, use the Import backup button. Choose the matching trusted JSON file. Repeat for /classic. Import is limited to empty trackers. Verify the results after refresh. Older revisions are not transferred. CSV is for reporting only.

## Optional AI
For paid requests set OPENAI_API_KEY and/or ANTHROPIC_API_KEY as server secrets. Redeploy after changing variables. Manual entry works without these keys. Each model can search for fixtures and odds. Scores remain manual. The interface conceals picks until all submit. A person with the login can see stored records.

## Local checks
With Node 24 run npm test. Tests use temporary SQLite and simulated external API calls. npm run build regenerates worker/index.js and public/build.txt. Database credentials are read only at runtime.
