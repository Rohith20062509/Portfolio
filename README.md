# Rohith’s Room

**[Explore the live room](https://rohithreddyportfolio.sunny20062509.workers.dev/) · [Run locally](#run-locally) · [How it works](#how-it-works)**

I’m Samala Rohith Reddy, a computer science student at SRMIST. I built my portfolio as a room you can explore. The monitors open my projects, the tennis racket tells you a little about life after class, and the cat has one rule. Stay off the keyboard.

<p align="center">
  <a href="https://rohithreddyportfolio.sunny20062509.workers.dev/">
    <img src="./public/r6.webp" width="44%" alt="Night view of the room with a glowing desk, two monitors and a city skyline">
    <img src="./public/r106.webp" width="44%" alt="Daylight view of the same room">
  </a>
  <br>
  <em>Two of the 26 room renders. The browser adds the characters, weather and interactions.</em>
</p>

## A quick tour

If you’re here to review my work, **Recruiter view** puts my projects, experience and résumé in one place. If you have a minute to explore, start at the monitors.

| Try this | What happens |
| --- | --- |
| Click a monitor | Open **RohithOS**, a desktop where you can browse projects in movable windows. |
| Open **X-Ray** and select the cat | Inspect the room’s wireframe and read the function that keeps Mochi on the mattress. |
| Open **Break My Project** and choose **Traffic spike** | Simulate 10,000 reads for 250 unique profiles. Enable caching and compare the results. The simulation runs in your browser. |
| Open **Hire me** and choose **Ride matching** | See how I’d handle two passengers booking the last seat at the same time, and how I’d test the solution. |
| Choose **Leave your mark** | Pick one of eight colours and claim an empty pixel on a shared 24 × 16 wall. |

Drag the room to rotate it, or focus it and use **←** and **→**. Press **Home** to return to the centre. The wake-up scene has skip and replay controls and respects reduced-motion preferences.

## How it works

### Keeping the scene interactive

The default view uses 13 camera angles, each rendered in Blender for day and night. That lets me keep the soft lighting and shadows without rendering the whole room in real time. For continuous rotation, you can enable **Continuous 3D rotation** in Room settings on a browser with WebGL 2.

Both modes share the same coordinate system. As the camera turns, [world.js](./public/world.js) projects the avatar, cat and clickable objects onto the screen. The alarm stays beside the bed, and you can still click the photo frame from another angle.

### Giving every visitor a pixel

The wall is the part of the room that visitors can change for everyone. A [TypeScript Worker](./worker/wall.ts) handles reads and writes at `/api/wall`.

```mermaid
flowchart LR
    A[Browser] -->|Page and room assets| B[Cloudflare static assets]
    A -->|GET or POST /api/wall| C[Cloudflare Worker]
    C -->|Read or claim a pixel| D[(D1 database)]
```

What if two visitors choose the same pixel? The [database schema](./migrations/0000_wall.sql) makes the cell number a primary key and the visitor hash unique. The Worker attempts one insert. If the cell or visitor already exists, it returns HTTP 409 and leaves the existing mark untouched.

The visitor ID comes from a first-party cookie. Clearing cookies or switching browsers creates a new identity. Room settings and personal photo-frame changes stay in the visitor’s browser.

## Run locally

Use **Node.js 24** and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Wrangler, usually [localhost:8787](http://localhost:8787). The development script applies the local D1 migration before starting the server. You can run the room without a Cloudflare account or Blender.

| Command | Purpose |
| --- | --- |
| `npm test` | Check all 26 renders and mesh size, then test wall conflicts, invalid cells and visitor ownership using in-memory SQLite. |
| `npm run check` | Bundle the Worker and check deployment settings in a dry run. |
| `npm run db:local` | Apply migrations to the local database. |

## Source guide

| Files | Responsibility |
| --- | --- |
| [index.html](./public/index.html) · [style.css](./public/style.css) | Homepage, layout and room controls |
| [app.js](./public/app.js) · [features.js](./public/features.js) | Portfolio content, algorithm demos, recruiter view and audio |
| [world.js](./public/world.js) · [graphics.js](./public/graphics.js) | Canvas animation, object positions, weather and WebGL 2 rendering |
| [os.js](./public/os.js) · [lab.js](./public/lab.js) | Desktop, X-Ray, failure simulations and visitor wall |
| [room.py](./room.py) · [finish.py](./finish.py) | Blender scene generation and image processing |
| [worker](./worker/) · [migrations](./migrations/) · [tests](./tests/) | Request handling, database schema and automated checks |

<details>
<summary><strong>Deploy your own copy on Cloudflare</strong></summary>

Review the résumé, photos, contact information and social links in `public/` before publishing. Replace them with your own if you fork this project.

1. Set a Worker name in [wrangler.json](./wrangler.json). Sign in and create a D1 database if you don’t already have one.

   ```sh
   npx wrangler login
   npx wrangler d1 create rohith-room-wall
   ```

2. If Wrangler offers to add a binding, decline. Update the existing `database_id` in `wrangler.json` with the ID returned by Cloudflare. Keep the binding named `DB` and the migrations directory set to `migrations`.
3. Check the bundle, apply the migration to the remote database and deploy.

   ```sh
   npm run check
   npm run db:remote
   npm run deploy
   ```

A static host can serve the files in `public/`. For the shared wall to work there, proxy `/api/wall` to the deployed Worker.

</details>

---

**Samala Rohith Reddy** · [GitHub](https://github.com/Rohith20062509) · [LinkedIn](https://www.linkedin.com/in/rohithreddy2006/)
