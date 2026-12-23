# A Personal Universe — Bogdan Đukić

A React + TypeScript + Vite portfolio with seven content windows and an interactive procedural pixel-art universe.

## Run

With Node.js 22.12 or newer:

```sh
npm ci
npm run dev
```

This Windows workspace also has a portable Node runtime in `../.tools/`. If Node is not on PATH:

```powershell
powershell -ExecutionPolicy Bypass -File .\dev.ps1
```

Vite prints the local preview address, normally `http://127.0.0.1:5173`.

```sh
npm run typecheck
npm run build
npm run preview
```

## Portfolio content

The retro desktop opens with About and Research Projects side by side on wide screens. Education and Experience follow, then Projects, Hobbies and Contact. Shortcuts and the taskbar reopen windows. Another shortcut opens the CV. Window controls support dragging, minimizing, closing and maximizing.

Research Projects features Visual Scene Understanding and Photometric Stereo. Projects starts with Botanica Algorithmica and the two course labs. On narrow screens windows stack and shortcuts wrap into two rows.

`src/components/Desktop.tsx` owns window state and desktop controls; `WorldSection.tsx` places existing content inside that window shell. Desktop icons are copied from the supplied retro computer pack; the mapping is documented in `public/media/desktop/SOURCES.md`. The shared `SpaceScene` and planet renderers are unchanged.

Project cards open centered case studies. Escape or Back restores the originating card and Forward reopens it. Deep links such as `?project=visual-reasoning#research` also work on reload. Figures and PDFs open in compact in-page viewers. Reports and the CV scroll continuously with zoom and selectable text; slide decks are already open inside Research Materials with navigation. The About window includes a direct View CV button.

The app is self-contained: profile images are bundled from `src/assets/profile/`, with no build imports from the root design-asset folders. `src/components/Resume.tsx` owns shared CV state and actions; `ResumeDialog.tsx` opens the accessible modal and lazily loads the existing PDF renderer.

Edit `src/data/portfolio.ts` to update:

- `profile`: introduction, portrait, social URLs and resume settings. Put the actual PDF at `public/Bogdan_Dukic_CV.pdf`, or configure another path.
- `education`, `experience`, `hobbies`: entries and expandable details.
- `src/data/projects.ts` imports the standalone `photometric-stereo.ts`, `animation-lab.ts` and `shapes-lab.ts` project profiles.
- `chapters` defines navigation, headings and themes for all seven windows.

Missing photographs and screenshots use framed placeholders. See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for local asset paths, image sizing, galleries, GIF/video previews, detail blocks, favorites and the PDF resume.

## Visual system

`src/styles/tokens.css` defines shared colors and fonts. `src/styles/desktop.css` styles the flat navy frames, title bars, status bars, black content areas, desktop shortcuts and taskbar. `src/styles/project-studies.css` controls cards and case studies. Sora sets headings, DM Sans sets body text and controls, and IBM Plex Mono sets the window titles and taskbar filenames. Fonts are locally bundled with licenses in `public/font-licenses/`.

A narrower About window sits to the left of Research Projects. Smaller screens stack the windows. Transparent gaps pass pointer input to the planetary background.

`WorldSection` provides the chapter heading, description, body, and optional footer/aside inside `DesktopWindow`. The shared `SpaceScene` is mounted once by `App`. Detail dialogs retain their independently scrollable content and nearly full-screen mobile layouts.

## Interactive space

`src/components/SpaceScene.tsx` owns a single fixed canvas, viewport sizing, the page camera, input and animation lifecycle. `src/scenes/space.ts` projects the seeded starfield, planets, rings, orbiting moons and a small distant sun. `planetSurface.ts` generates spherical surface atlases: terrestrial continents, rocky craters, icy plates, turbulent gas bands and volcanic fissures. `spaceTypes.ts` defines the renderer/input contract. Earlier biome renderers remain as unmounted source references; they are not imported by the version-two app.

Scrolling moves the camera along a curved path past Aurelia, Vesper, Nereid, Solis, Ember and Caelum. Depth projection makes approaching planets grow and passed planets leave the view; camera yaw, pitch and roll move their perspective together with the starfield. Planet trajectories follow the camera projection independently of the text panels, which can naturally occlude them. Subtle pointer parallax adds depth on devices with a mouse. The sun remains a distant reference rather than expanding over the final chapter.

The exposed parts of all six bodies are interactive:

- Drag horizontally to rotate around the axis and vertically to tilt the sphere.
- Focus a planet and use the arrow keys; Shift increases the step.
- Press Home to restore its orientation; Enter or Space advances rotation.
- Mouse-wheel scrolling remains normal over planets. Touch controls allow vertical page scrolling.

Rotation changes spherical texture sampling, not a CSS rotation of a flat image. Each planet retains its own orientation. Transparent hit areas follow the rendered sphere positions and depth ordering, stay behind the opaque content frames, and are hidden outside the view.

## Motion and performance

The shared scheduler limits animation to 24 frames per second. One viewport-sized canvas uses at least three CSS pixels per logical pixel, ignores device DPR and caps buffers at 480 pixels wide, 1,200 pixels high and 300,000 total pixels. Crisp nearest-neighbor enlargement preserves the pixel grid. Renderer loops and detail counts are bounded; sphere geometry and material textures are cached.

Seeds come from `crypto.getRandomValues` once per page load, preserving each generated planet through navigation, resizing and React StrictMode. Reloading varies coordinated colour families, continent scale, land coverage, clouds, polar ice, crater density, plate fractures, gas bands and storms. Opening and final terrestrial worlds always receive different palette families. Sizes vary within 87–113% of their base values; axial tilt, spin, ring presence/width/colour and zero to two moons also vary. The opening planet retains its rings. Traits are sampled once and textures are baked once: no new randomness is introduced during animation. Planet classes and flight-path coordinates remain fixed so this variety does not alter the continuous camera movement.

Hidden documents unsubscribe from animation. Reduced motion freezes automatic rotation, inertia, pointer parallax and the scroll camera, while deliberate drag/keyboard rotation still works. Preference changes take effect without reloading. Resize and content observers keep the camera range current as windows open and close. Listeners, pointer capture and scheduler subscriptions are cleaned up on unmount.

If canvas rendering is unavailable, the portfolio content remains usable against a dark background.

## Validation

Hobby pages live in `src/data/hobbies.ts`, with shared journal, album and photo-viewer components in `src/components/HobbyDetail.tsx` and styling in `src/styles/hobbies.css`. Personal stories alternate with albums instead of tags and timeline lists. Fishing and basketball each have two albums; board games feature the collection alongside game-night photos. Add or reorder album items in the data file. Gallery arrows sit over the media; clicking a photograph opens its larger view.

Deployable photographs, thumbnails, video posters and clips are in `public/media/hobbies/`. Photographs are WebP copies of the originals in the repository's `images/` directory. `VideoPlayer.tsx` shows a large central play button, preloads metadata for the selected clip, then enables native controls on playback. Clips use fast-start MP4 containers, pause when out of view and stop when changing slides. The childhood basketball video is the updated 11-second clip. Asset origins are recorded in `public/media/hobbies/SOURCES.md`; the originals are not needed by the build.

Video game favorites are a curated list, with locally stored official Steam artwork. The Steam icon and library link point to Bogdan's profile. There is no live library import: the public games listing required sign-in when checked, and the static site does not contain a Steam API key or depend on a Steam request to render.

Run `npm run build` for TypeScript and the production bundle. Local browser checks and screenshots live in ignored `.qa/`; their Playwright tooling is outside the application in `../.tools/qa/`.

The version-two checks cover the continuous canvas, actual two-axis mouse rotation, keyboard/reset behavior, scroll camera, normal wheel scrolling, reduced motion, hidden-document event handling, stable seeds on resize, fresh seeds on reload and mobile/desktop layouts. The portfolio checks cover navigation, project history, dialogs, focus restoration and automated accessibility. A controlled visibility event in headless Chrome checks lifecycle code; it does not simulate an actual operating-system background tab.

## GitHub Pages deployment

The repository includes [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml). It builds `pixel-worlds/` and deploys the generated `dist/` artifact on every push to `main` or `v2`; it can also be started from the Actions tab.

Before the first deployment, open the GitHub repository’s **Settings → Pages** and set **Source** to **GitHub Actions**. Then commit and push the workflow together with the portfolio files:

```powershell
git add README.md .github pixel-worlds
git commit -m "Deploy portfolio with GitHub Pages"
git push origin v2
```

The workflow passes the actual Pages base path from `actions/configure-pages` to Vite using `PAGES_BASE_PATH`, supporting repository sites, user sites, and custom domains. The repository is `bgdj11/bgdj11.github.io` and the deployed portfolio URL is `https://bgdj11.github.io/`. Both the deployed site and local builds use `/`. If a previous PowerShell session set a project subpath, run `Remove-Item Env:PAGES_BASE_PATH -ErrorAction SilentlyContinue` before `npm run build` and `npm run preview`. Public media, frames, PDFs, slide viewer resources and social icons resolve through Vite’s base URL.
