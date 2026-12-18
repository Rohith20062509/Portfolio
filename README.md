# Rohith’s Room 8.0

The clickable desk frame uses public/frame.webp, your original photo. To change the default for all visitors, replace that file with a square WebP and deploy again. Choosing a photo on the page saves it only in that browser. The avatar portrait lives in public/rohith.webp.
The introduction plays once on each load. Use Replay intro to hear the alarm if autoplay is restricted. Reduced motion skips the opening automatically.
An independent copy of Samala Rohith Reddy’s software engineering portfolio. The site runs on Cloudflare Workers with static assets and a D1 database for Leave Your Mark. You can preview everything locally without a Cloudflare account.

## Start on your Mac

1. Install Node.js 24 LTS from https://nodejs.org/ if needed. Check your version with `node -v`.
2. Unzip the archive. Open Terminal, type `cd ` with a trailing space, drag the extracted folder containing package.json into Terminal, then press Return.
3. Run these commands in order.

```sh
npm ci
npm run dev
```

Open the local address Wrangler prints, usually http://localhost:8787. Use Control+C to stop. On later visits run `npm run dev`. Opening index.html directly skips the local server and database.

## Before publishing

The public folder includes Rohith-Reddy.pdf with your phone number and email. Replace it with a redacted PDF under the same name if you want to keep the phone number private. The site also includes your email and social links. A public GitHub repository exposes the files in it. Keep the repository private if you prefer.

## Deploy to your own Cloudflare account

This creates a separate website. It does not change the existing ChatGPT-hosted site. A normal workers.dev deployment is public, so review the résumé first.

1. Create a Cloudflare account at https://dash.cloudflare.com/. From the project folder, sign in and create a D1 database.

```sh
npx wrangler login
npx wrangler d1 create rohith-room-wall
```

2. Open wrangler.json. Replace the all-zero database_id with the ID printed by Cloudflare. Keep one D1 entry bound to DB. If Wrangler offers to configure the database automatically, you can decline and edit the existing entry yourself.
3. Validate the bundle, apply the remote database migration, then deploy.

```sh
npm run check
npm run db:remote
npm run deploy
```

4. Open the URL printed by Wrangler. Check the homepage, Hire me, X-Ray, RohithOS, résumé, and Leave Your Mark. The wall starts empty. Confirming a pixel saves it permanently. The local development database stays on your Mac.
5. To update later, edit the source and run `npm run deploy`. Apply new database migrations first if you add any.

## Where to make changes

- public/index.html and public/style.css contain the homepage and visual design.
- public/app.js contains the portfolio entries, actions, and algorithm demos.
- public/world.js and public/graphics.js control animation, weather, and WebGL rendering.
- public/os.js implements the desktop. public/features.js contains the recruiter view, résumé-based Q&A, audio and games.
- public/lab.js contains the hiring scenarios, fault simulations, X-Ray viewer and pixel wall interface.
- worker/index.ts and worker/wall.ts serve the app and wall API. migrations/0000_wall.sql defines the empty database.
- public/room.bin, public/room.json and the 26 WebP views are ready to use. room.py, render and finish.py are optional Blender and Python tools for rebuilding them. Optional offline rendering uses Blender 4.3 and Python with numpy, opencv-python-headless and oidn on Linux x64. You do not need Blender to run or publish the site.
- License notices for the icons and fonts are in public/.

## Notes

This export replaces the original hosting wrapper with a standalone Cloudflare Worker. The wall uses an anonymous first-party cookie and stores a hashed visitor identifier in D1. It allows one mark per browser cookie, not a verified identity. Clearing cookies or changing devices gives a new visitor identity. No production database records, account credentials, build cache or chat history are included.

The GitHub activity view and optional live Chennai weather use public network APIs. Embedded project previews depend on the external sites. The assistant matches local portfolio text. The failure lab runs simulations entirely in the browser.

Run `npm test` with Node.js 24 to check the room assets and exercise the wall API against an in-memory database. Run `npm run check` to validate deployment without publishing.
