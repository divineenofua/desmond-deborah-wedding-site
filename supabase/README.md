# Well Wishes setup

1. Create a Supabase project.
2. Apply `migrations/20261126000000_well_wishes.sql` using the Supabase SQL editor or Supabase CLI.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the project's API settings.
4. Restart the Next.js development server.

The migration creates the public `well-wishes` image bucket and `well_wishes` table. Row-level security lets visitors read and post wishes and upload JPG, PNG, or WebP images up to 5 MB. Only the public anon key belongs in `.env.local`; never put a service-role key in a `NEXT_PUBLIC_` variable or browser code.

The scrapbook photo's framing is saved in a `#wish-photo=...` fragment on its `image_url`. Browsers do not send URL fragments when requesting the image, so the existing public storage URL and database schema remain unchanged.
