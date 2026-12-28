# How it works

A static website, two devices, and a direct link between them.

```mermaid
flowchart LR
  subgraph S[Source: the device that films]
    camera[Camera and microphone] --> useSource
  end
  subgraph V[Viewer: the device that shows]
    useViewer --> screen[Screen]
    useViewer --> files[Recordings and photos]
    mic[Its own microphone] --> files
  end
  useSource -- "picture, sound, photos, messages (direct)" --> useViewer
  useViewer -- "messages (direct)" --> useSource
  relays[Public relays] -. "only to find each other" .- useSource
  relays -. "only to find each other" .- useViewer
```

## The roles

The same page plays every role. `App.vue` reads the address:

| Address | Role | Page | Logic |
|---|---|---|---|
| no invitation | **viewer**: shows, records, keeps the files | `ViewerPage.vue` | `useViewer.ts` |
| `#/t/<room>.<secret>` | **source**: films | `SourcePage.vue` | `useSource.ts` |
| `#/o/<room>.<secret>` | **OBS**: shows only the picture and plays the sound | `ObsPage.vue` | `useObsOutput.ts` |

Viewer and source have the same buttons. A button acts on its own device, or sends a request to the other one.

## From opening the page to the live picture

```mermaid
sequenceDiagram
  participant V as Viewer
  participant R as Public relays
  participant S as Source
  V->>V: draws a random room and secret, shows the QR code
  S->>S: scans it, the person presses "Film" and allows the camera
  V-->>R: encrypted offer
  S-->>R: encrypted answer
  V->>S: direct link open
  S->>V: state (camera, microphone)
  S->>V: picture and sound
```

The room and the secret are after the `#`: browsers never send that part to the website.

## The OBS link

```mermaid
flowchart LR
  source[Source] -- "first link" --> viewer[Viewer]
  viewer -- "second link, other room and secret" --> obs[Page inside OBS]
```

- **The viewer relays** (`useObs.ts`). The phone sends nothing more, and its link still accepts two devices only.
- **Watching only.** The viewer ignores everything that comes from the OBS link.
- **Same link every time.** It is kept in `localStorage`, only after the person asks for it.
- **It retries alone** (`keepLink.ts`): nobody is there to reload a page inside OBS.
- **Nothing is written on the OBS page**, not even an error: it would appear in the video. The OBS menu of the viewer shows the state.

## The picture settings

- Both devices share the same values (`usePicture.ts`, message `picture`). The last change wins, like the text to read.
- The camera zooms if it can (`lens.ts`) and says how much (message `lens`). The screen does the rest.
- **Screen and OBS:** a CSS filter, done by the graphics card. **Recording:** the picture is redrawn (`painter.ts`), only once a setting was touched. **Photo:** redrawn once. `look.ts` gives the same result everywhere.
- **Background:** `useBackground.ts` replaces the received stream by a redrawn one, so the screen, the recording and OBS all get it. The device that shows the picture does the work. `segmenter.ts` finds the person (MediaPipe, loaded only on demand, one image at a time), `cutout.ts` draws the new background, also in photos.

## The installed app

- `public/manifest.webmanifest` gives the name and the icons. `src/pwa/useInstall.ts` shows the button when the browser allows it.
- `build/sw.js` keeps a copy of the site, only used without internet. **The page always comes from the network first**, so two devices run the same version, and an update never reloads an open page.
- The address of a page is never stored: it can contain the secret.
- It does not run with `npm run dev`. To try it: `npm run build && npx vite preview`.

## Folders

| Folder | Role | Depends on |
|---|---|---|
| `src/link/` | The direct link, the invitation and the messages | Trystero, Zod |
| `src/media/` | Camera, microphone, recording, photo | The browser only |
| `src/pages/` | The two pages and their logic: joins the link and the media | Everything |
| `src/components/` | Buttons, menus, badges. No network, no camera | `i18n` |
| `src/pwa/` | Installing as an app | The browser only |
| `src/i18n/` | All texts, one file per language | Nothing |
| `public/` | Icons and app manifest, copied as they are | |
| `build/` | Makes `sw.js` during the build | |
| `tests/unit/` | Fast tests with fake cameras | |
| `tests/e2e/` | Two real pages connected to each other | |

Only `link.ts` knows Trystero. To replace it, change that file alone.

## Rules worth knowing

- **What the screen shows comes from the device that acts.** The viewer never guesses that the camera is off: it waits for the `state` message.
- **Consent.** `useSource` remembers what the person opened on that device. A remote request for anything else only shows a message.
- **"Stop" keeps the link.** Leaving and coming back would go through the relays again, which can take up to a minute.
- **The viewer records.** It already receives the picture and both sounds. A file cannot gain or lose its picture on the way, so turning the camera on or off starts another file.
- **The photo is taken by the source**, at full camera size, then sent.
- **Content Security Policy.** The published page only loads its own files; see `vite.config.ts`.

## Recipes

**Add a message between the devices**
1. Add a line in `src/link/messages.ts`.
2. Send it from one page with `send` or `ask`, and handle it in `obey` (source) or `onMessage` (viewer).
3. Add it to `tests/unit/messages.test.ts`.

**Add a button on both devices:** `src/components/LiveControls.vue`, then listen to it in both pages.

**Add an icon:** one line in `src/components/icons.ts`. Never import the whole library: it is 33 MB.

**Add a language:** copy `src/i18n/fr.ts`, translate it, and add one line to `LANGUAGES` in `src/i18n/index.ts`.
