# Pairform V5 • Cloudflare Workers and D1

This standalone copy runs both the three-player challenge and the classic comparison under one private login. Use a computer for setup. After deployment you can use the app in Safari on your iPhone. The existing hosted Pairform stays unchanged.

## 1. Prepare

Create or sign in to your [Cloudflare account](https://dash.cloudflare.com/). Install [Node.js 24 LTS](https://nodejs.org/en/download) with npm. Extract the ZIP and open Terminal or PowerShell in the Pairform folder containing package.json. Run each command separately.

```sh
node --version
npm ci
npm test
npx wrangler login
npx wrangler whoami
```

Approve Cloudflare login in your browser. Verify the account before continuing. Choose a new Worker name in wrangler.jsonc if you already have a Worker named pairform-private. Never approve replacing an unrelated Worker.

## 2. Connect a new D1 database

```sh
npx wrangler d1 create pairform-db --update-config=false
```

Copy the returned database UUID. Open wrangler.jsonc in a text editor. Replace only REPLACE_WITH_D1_UUID with the UUID, keeping the quotation marks. Save the file. Keep the binding named DB. The Worker uses env.DB. There is no database password or connection URL to paste into the web page.

If you already created the database in this Cloudflare account, use `npx wrangler d1 list` to retrieve its UUID instead of creating another one. Use an empty database dedicated to Pairform.

```sh
npx wrangler d1 execute pairform-db --remote --file=./schema.sql
npx wrangler d1 execute pairform-db --remote --command="SELECT COUNT(*) AS versions FROM snapshots"
```

A new database should return zero. The snapshots table stores a new revision for each cloud save. The challenge and classic trackers use separate records. The --remote option targets your hosted database. A local schema alone will not initialize it.

## 3. Optional transfer from the existing site

Skip this step to start fresh. The ZIP contains no personal data. A new domain cannot read the previous site's browser storage.

On the original site, finish any pending blind entries, wait for Cloud saved, then click JSON backup. Download the classic backup separately from Singles vs combined. Use only your own trusted backups. Copy them to this folder. Run only the pair of commands matching each backup you have. Do this before entering data on the new site.

```sh
node transfer.mjs challenge pairform-challenge1-backup.json
npx wrangler d1 execute pairform-db --remote --file=./import-challenge.sql
```

```sh
node transfer.mjs classic pairform-v1-backup.json
npx wrangler d1 execute pairform-db --remote --file=./import-classic.sql
```

The importer copies current state only, including scores and price corrections. It skips a tracker with existing records, and does not merge or overwrite histories. Keep backup files private. Move the generated SQL files out of the project after import. CSV is for analysis only.

## 4. Publish and secure the site

```sh
npm run deploy
npx wrangler secret put PAIRFORM_PASSWORD
```

At the hidden prompt paste a unique password from your password manager with at least 16 printable ASCII characters and no spaces. The Worker denies access until this secret is set. Use the HTTPS workers.dev URL printed by the deploy command. If asked, register a workers.dev subdomain in Cloudflare first.

- Username is **pairform**
- Password is the secret you just set
- The root URL opens the challenge. Append /classic for the two-strategy view.

This is a single-owner app. Anyone with the login can read the saved data and use any connected paid APIs. Blind picks are concealed in the interface only. Do not share credentials or use a shared browser profile. The browser may retain login and local backups.

## 5. Verify synchronization

Add a draft match and enter odds. Wait for Cloud saved and a version number. Reload the same day, then sign in from your phone and check the same day. Refresh when switching devices. If another tab has newer changes, export your draft before reloading. Avoid editing simultaneously.

```sh
npx wrangler d1 execute pairform-db --remote --command="SELECT scope, MAX(rev) AS latest FROM snapshots GROUP BY scope"
```

For a complete database backup, including prior revisions, use a fresh filename each time.

```sh
npx wrangler d1 export pairform-db --remote --output=pairform-full-backup.sql
```

Store the SQL securely outside the source folder. No automatic deletion occurs after 30 days.

## 6. Optional model connections

Manual imports work without any AI keys. For paid requests, set only the secrets you intend to use in your own account.

```sh
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put ANTHROPIC_API_KEY
```

Enter keys only at the secret prompts. Never place them in HTML, wrangler.jsonc, chat or source control. Verify provider billing and model access before requesting forecasts. API requests send the shared options and notes. Fixtures, odds and results remain manual. There is no scheduled job or live sports feed in the ZIP.

## Troubleshooting

- 503 before login usually means the password secret is missing or invalid. Set it again.
- Cloud unavailable means check the DB binding, UUID and remote schema. Verify the account with wrangler whoami.
- If a new upload shows no history, check the selected day and the latest revision query before importing anything.
- For later source edits, run npm run deploy again from this folder. Keep the same DB binding. The build regenerates worker/index.js from the source files.

[Cloudflare D1 setup](https://developers.cloudflare.com/d1/get-started/) · [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [D1 commands](https://developers.cloudflare.com/d1/wrangler-commands/)
