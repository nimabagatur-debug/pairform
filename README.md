# Pairform 5.1 for Vercel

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
For paid requests set OPENAI_API_KEY and/or ANTHROPIC_API_KEY as server secrets. Redeploy after changing variables. Manual entry works without these keys. The app does not fetch live fixtures or scores. The interface conceals picks until all submit. A person with the login can see stored records.

## Local checks
With Node 24 run npm test. Tests use temporary SQLite and simulated external API calls. npm run build regenerates worker/index.js and public/build.txt. Database credentials are read only at runtime.
