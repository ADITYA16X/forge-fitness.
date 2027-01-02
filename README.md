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
- Search curated dishes and USDA SR Legacy entries. Unmatched names of three or more characters and brand suggestions trigger an online name search through the Vercel API to Open Food Facts. Photos stay local unless you separately upload one to Google Lens. Source data from Open Food Facts is available under ODbL. Check the serving size and review the packaging.
- The production build downloads a checksum-verified vision model. Use LOCAL_CLIP to specify a local copy. Run npm test for counting and food tests.

## Meal discovery and AI coach
- Indian recipe values are estimates per 100 g. Each serving button gives an editable starting weight. For chhole bhature the reference is https://coachhimanshu.com/calories/chole-bhature. Homemade recipes and restaurant portions vary.
- public/discover.bin contains 512-dimensional normalized CLIP text vectors in the exact order of discover in app/india.js. Regenerate both together if changing the visual list. The scanner compares image features locally and can also ask an already installed browser vision model when no candidates match. Review every result.
- AI coach uses the browser Prompt API when a compatible text model is already available. Otherwise a local nearest-example classifier selects a response based on logs and targets. Full AI chat is opt-in and sends the question and three recent turns via Vercel AI Gateway using project OIDC or a server-only AI_GATEWAY_API_KEY. A separate checkbox includes summary metrics. Closing the panel clears local messages. Gateway usage counts against team credits. The coach endpoint limits bursts per instance. Use platform rate limits for larger deployments.

Enable device AI downloads the 8-bit SmolLM2-360M-Instruct model in a dedicated Web Worker (about 390 MB including runtime). The browser may cache model files. Closing the coach unloads the worker. Download requires Hugging Face access. For development use npm run build and npm exec vite preview to serve the runtime. Model source https://huggingface.co/onnx-community/SmolLM2-360M-Instruct-ONNX (Apache 2.0). No account details or conversation are sent for model downloads.

## Sign-in and yoga
Enable Google in Supabase Authentication → Sign In / Providers using a Google web OAuth client. Register the production origin and the callback URL shown in Supabase, then save. The Google button activates when the public provider settings report Google enabled. Only while the provider is unavailable, a one-time email link keeps cloud accounts accessible. Keep client secrets exclusively in the provider dashboard.
Yoga tutorials, saved poses and timed sessions use the current profile and existing daily records. Optional spoken cues use browser speech synthesis. Additional dishes from FoodData Central FNDDS supplement the searchable catalog. Recipe serving weights and macros are estimates. Search coverage is broader than the scanner’s visual labels.
