# Random Frames

*Life, captured without a plan.*

A personal photography journal by Prathamesh Nehete. Browse everyday moments, street scenes and travel memories by collection, scroll through a 35mm film roll, or let Random Frame choose a photograph.

## Run locally

Install Node.js 22.12 or newer in the 22.x line, or Node.js 24 LTS, with npm. From a fresh checkout, run these commands in the repository root.

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173/. If dependencies are already installed, run only `npm run dev` from `frontend/`. If Vite reports another running instance, open the URL it lists or stop that instance with Ctrl+C before restarting.

## Explore the journal

- **Gallery** — Search titles and tags, filter favourites, and switch between masonry and grid views.
- **Photo viewer** — Zoom in, swipe or use the arrow keys to browse, and press Escape to close.
- **Film Roll** — Scroll vertically on desktop or swipe sideways on mobile.
- **Studio** — Visit `/studio/login` and use a dummy email and password to try uploads, edits and collection management.

Studio is a frontend demo. It has no authentication or access control. Photo and collection changes reset on refresh. Use sample files and never enter real credentials.

## Project layout

| Path | Purpose |
| --- | --- |
| `frontend/` | React app built with Vite, Tailwind CSS, React Router, Framer Motion and GSAP |
| `frontend/src/data/` | Sample photos and collections |
| `frontend/src/context/Journal.jsx` | Shared journal state and mock updates |
| `frontend/public/` | Optimized photographs and film textures |
| `backend/` | Reserved for future development |

No backend, database or environment variables are required. See [photo sources](frontend/PHOTO-SOURCES.md) for the sample images.

## Production build

Run `npm run build` from `frontend/`. The output goes to `frontend/dist/`. For static hosting, configure a fallback to `index.html` so direct links to React Router pages work.
