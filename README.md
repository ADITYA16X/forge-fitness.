# FORGE Fitness by Aditya

Responsive workout, nutrition and habit tracker with on-device food recognition and optional cloud profiles. The visual model downloads on the first scan (about 85 MB) and runs in the browser and provides candidate dishes. Check the match and portion before logging.

## Run locally

Use Node 22.13+ or Node 24. Run `npm ci`, then `npm run dev`. Run `npm run build` to create the production dist folder.

## Deploy

Use the repository name **ADITYA16X/forge-fitness**. Import the repository into Vercel and choose **forge-fitness-aditya** as the project name. Vercel assigns the available production domain. Alternatively run `npx vercel login` and `npx vercel deploy --prod` from this directory. Select the intended personal team and project.

## Private accounts

Without cloud configuration, a device profile is saved in the current browser. Other people sharing the same browser profile can view it. Clearing site storage deletes the local profile.

1. Create a Supabase project and run schema.sql in its SQL editor. The owner policy limits reads and writes to the authenticated account.
2. In Supabase Authentication, enable email sign-in and configure the production HTTPS URL as the Site URL. Allow the exact production root URL with a trailing slash as a redirect. Configure email delivery for public users.
3. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to Vercel project environment variables. Only use the publishable key. Never use a service-role or secret key in the frontend.
4. Redeploy. Test email sign-in with two accounts before sharing. Verify each account only sees its own logs.

Cloud profiles start empty. Existing records at a different host and device profiles are separate. No personal records or account credentials are included in this repository.

Third-party notices are in public/credits.txt and public/*license.txt.

## Training and food tools

- Live Coach runs MediaPipe Pose locally. Use a side view, start with straight limbs, and review the count before saving. Tracking depends on visibility. Cues are estimates.
- Create plans, review training history by muscle group, log body measurements and track XP. Recovery bars measure time since a logged session.
- Share a seven-day challenge link with friends. Supabase Realtime public channels must be enabled. Participants share a nickname and self-reported score with people holding the room link while the panel is open. Saved friends and score snapshots use existing profile storage.
- Watch supports Bluetooth heart rate broadcasts and timed GPX/TCX file imports. The app only saves a summary when confirmed.
- Search local USDA SR Legacy entries or explicitly send a product search to Open Food Facts via the Vercel API. Source data from Open Food Facts is available under ODbL. Check the serving size and review the packaging.
- The production build downloads a checksum-verified vision model. Use LOCAL_CLIP to specify a local copy. Run npm test for counting and food tests.
