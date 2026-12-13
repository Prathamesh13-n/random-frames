# Random Frames

*Life, captured without a plan.*

Prathamesh Nehete’s private photo journal. The React app uses Supabase Auth, PostgreSQL and a private Storage bucket. Supabase is the only backend. The existing gallery, film roll, photo viewer and Studio all require the one registered owner.

## Preview the design locally

With no Supabase variables configured, run `npm ci` once in **frontend**, then `npm run dev`. Choose **Preview journal** on the cover. A fresh checkout shows nine sample frames plus the five Beyond the Code photos already in this repository. The original development computer uses its separate local album instead. Favourites are saved in this browser for this origin. The preview stays open across a refresh in the same tab. Use Exit local preview to return to the cover. Studio and Supabase remain separate.

The optional override is enabled by the ignored file `frontend/raw/preview-album.json`. Its metadata and matching local WebP originals are read only for the localhost development preview. Anyone with access to the running preview on that computer can see the album. Avoid sharing the development server or browser profile. The local preview is excluded from production builds and disabled when Supabase is connected. To keep images across devices, upload them through Studio after connecting Supabase.

**Moments of the Week** groups the archive Monday through Sunday. It opens the most recent week with frames, using capture dates first and local upload dates when needed. Favourites appear first. Use the arrows to move between weeks and open a photograph to browse the full week.

The three cover images are public [Unsplash photographs](frontend/PHOTO-SOURCES.md) from the sample set. Keep personal images in the private bucket.

## 1. Prepare Supabase

Start with a new dedicated project. Keep its database password, secret keys and service role out of the repository and out of Vite.

1. In Authentication settings enable email/password, disable **Allow new users to sign up** and anonymous sign-ins, and leave unused providers off. See [Supabase Auth configuration](https://supabase.com/docs/guides/auth/general-configuration).
2. In Authentication → Users → Add user, create the owner with a strong password and confirm the account. Copy the user's UUID. Do not paste the password into SQL or chat.
3. In the SQL Editor, run these files once in order as project administrator. The first migration expects empty application tables. The third creates a new private bucket and intentionally stops on a naming conflict.

   - [Schema, constraints and cleanup queue](supabase/migrations/001_initial_schema.sql)
   - [Owner authorization and database policies](supabase/migrations/002_security_policies.sql)
   - [Private bucket and object policies](supabase/migrations/003_storage_policies.sql)

4. Replace the placeholder below with the owner's Auth UUID and run this once in the SQL Editor. The singleton table accepts only one account. It has no browser grants.

```sql
insert into private.journal_owner (user_id)
values ('REPLACE_WITH_AUTH_USER_UUID'::uuid);
```

5. Confirm the Data API exposes the public schema, never the private schema. Check that **random-frames** is private and that the project file size limit allows 20 MiB. The bucket allows JPEG, PNG and WebP. If you lower the limit, adjust the UI, validator and SQL together.
6. Configure Authentication → URL Configuration. For local development use `http://localhost:5173` as the Site URL and add `http://localhost:5173/studio/login` to Redirect URLs. Password login itself uses no callback.

## 2. Run locally

Use Node.js 24 LTS and npm. From the repository root in PowerShell, run the following for a fresh clone.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
```

Skip the copy if you already have a local file. Set these two values in **frontend/.env.local** using the project's Connect panel and [API keys](https://supabase.com/docs/guides/api/api-keys).

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

For older projects use `VITE_SUPABASE_ANON_KEY` instead of the publishable key. Browser environment values are visible to visitors. Authorization depends on the database and Storage policies. Run `npm run dev` from frontend and open the URL Vite prints. Restart after changing configuration.

## 3. Start your archive

- Sign in at **/studio/login**. Create albums in Studio → Collections. Use **Upload new photograph** to import original files, optionally selecting several at once. Uploads are private. The previous demo images are never auto-imported.
- Originals retain the entire file, including any embedded GPS. The app reads only camera model and capture date from supported JPEG metadata. Remove sensitive metadata before uploading if you do not want it in the original file. Location is entered manually.
- Each upload creates a UUID original and a WebP thumbnail under the owner's folder. The database stores paths. Temporary signed links last ten minutes and may work until expiry after logout. Do not share them.
- Use Studio → Photos → Edit to move frames, assign categories and tags or set featured and favourite status. Select covers from the album's own frames. Deleting an album unassigns its frames. A photo categorized **Portrait** is preferred on About, otherwise the newest photo is used.
- The app loads metadata in 200-row queries and renders the archive in groups of 24. Thumbnails are signed near the viewport. Original images open in the viewer or hero. Refresh to see changes made on another device.
- Deleting a photo permanently removes its row and queues both paths for deletion in the same database transaction. If Storage fails, reconnect and use **Retry cleanup** or reload. After an interrupted upload with an uncertain result, check the reported UUID against photos.id and the two Storage folders before retrying. Only remove unmatched files after confirming no upload is running. Use Storage tools to remove files.

## 4. Verify

From frontend run `npm run build` and `npm test`. The tests use isolated PostgreSQL via PGlite with Supabase role and schema fixtures, plus a Playwright browser with synthetic API responses. Edge is the default. If Edge is unavailable, run `npx playwright install chromium` and set `$env:BROWSER_CHANNEL='chromium'`. These are development tools only.

For a real project, upload one non-sensitive test frame and confirm it opens as owner. In SQL Editor run `select storage_path from public.photos limit 1;`. Set `TEST_STORAGE_PATH` in .env.local to that exact path without the bucket name. Run `npm run test:live` from frontend. This uses an anonymous client to check database access rejection, signing denial and rejection of the public object URL. No owner password is required.

Before using personal photos, check the following on the hosted project.

- Confirm a signed-out browser redirects to login for every route. Confirm a second dashboard-created test account is denied and then remove it. Leave registrations disabled.
- Upload one image, then multiple images with repeated names and one invalid file. Confirm only valid frames persist after a refresh and on a second device signed in as owner.
- Check the filters, viewer, random selection, favourites, featured frames, album cover, moves and deletion. Verify both files disappear from Storage and the cleanup queue empties. Sign out and retest private routes.

## 5. Deploy with Vercel

1. Keep the GitHub repository private if it contains personal images. Legacy files under frontend/public, frontend/raw and frontend/src/data are excluded from the new production build. Older Git commits and previous deployments may still expose files. Review their access separately. Never commit real environment files.
2. Connect GitHub in Vercel, import **Prathamesh13-n/random-frames**, select the branch containing this integration and set the Root Directory to **frontend**. Select Vite, use **npm ci**, **npm run build** and **dist**. [Vercel configuration](frontend/vercel.json) includes the SPA fallback for direct links. See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).
3. In Vercel Project Settings → Environment Variables, add the two browser values above for Production. Use a separate test project for previews or leave preview variables unset. Deploy and redeploy after any variable change.
4. In Supabase set Site URL to the exact HTTPS production origin. Add the full production URL ending in **/studio/login** to Redirect URLs. Keep only the local and production URLs you use. See [redirect URL configuration](https://supabase.com/docs/guides/auth/redirect-urls).
5. Smoke-test a direct link to **/gallery** and sign out. Future GitHub pushes to the production branch trigger Vercel builds. Apply new SQL migrations separately before releasing dependent code.

The SQL files are under **supabase/migrations**. The SDK, database operations and browser image utilities are in **frontend/src/lib**, **services** and **utils**. There is no separate application server to deploy.
