# esports lobby.gg (Next.js)

## Folder layout (put each file in the folder shown)

    package.json
    README.md
    pages/
      _app.js
      _document.js
      index.js          (home page)
      posts.js          (latest posts, game and topic filters)
      stats.js          (BGMI streamers table)
      [section].js      (schedule, creators, about, contact)
      post/
        [id].js         (one news article)
      api/
        streamers.js    (YouTube numbers)
        pmgc.js         (PMGC live standings)
    components/
      Nav.js
      PmgcIsland.js
      StatsTable.js
      ui.js
    lib/                (login and permission helpers)
      supabase/browser.js, server.js, admin.js
      auth.js, log.js, api.js
    data/
      content.js        (games, news, schedule, creators, social links)
      channels.json     (your list of streamers)
    styles/
      globals.css
    public/             (all pictures)
      logo.png, logo-icon.png, pmgc-logo.png, soul-pmgc.jpg,
      bgmi.jpg, pubg.jpg, gta6.jpg, valo.jpg, ff.jpg, coc.jpg

## Put it online (free)
1. Upload everything to a GitHub repository, keeping the folders above.
2. Go to https://vercel.com, choose "Add New Project" and import the repository. Vercel detects Next.js by itself.
3. Before deploying, add two environment variables:
   - `YOUTUBE_API_KEY`: a free key from Google Cloud (enable "YouTube Data API v3").
   - `LIQUIPEDIA_UA`: for example `esportslobby.gg/1.0 (you@example.com)`. Liquipedia asks API users to identify themselves.
4. Press Deploy.

## Dashboard (private)
Needs a Supabase project. Add these in Vercel: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (keep this one secret).
- /admin/login: owner and editor log in
- /admin/owner: owner dashboard (Manage Admins, Categories)
- /admin/editor: editor dashboard

## Changing things
- **News, schedule, creators, games:** edit `data/content.js`. For a new article, copy one block in POSTS, give it a new id and set `publishedAt` to the real time in UTC. The "2 mins ago" text counts up by itself.
- **Streamers:** edit `data/channels.json` (use @handles or channel IDs).
- **Pictures:** replace the files in `public/` with the same names.

## What updates by itself
- YouTube subscribers, views and video counts refresh about once a minute.
- PMGC standings come from Liquipedia and refresh about once a minute. If the source can't be read, the island says "Live results currently unavailable".
- Watch time, expected revenue and Instagram numbers are not available automatically, so they are not shown.
- Standings are from Liquipedia (CC BY-SA); the credit link is shown in the PMGC panel.

## Running it on your own computer (optional)
    npm install
    npm run dev
