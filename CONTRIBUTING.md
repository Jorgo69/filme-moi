# Contributing

[Français](CONTRIBUTING.fr.md)

Thank you for helping. Issues and pull requests are welcome in English or in French, and small ones are the best way to start.

## Set up

Needs Node 22.

```bash
git clone https://github.com/YOUR-NAME/filme-moi.git
cd filme-moi
npm install
npm run dev
```

Open `https://localhost:5443` and accept the local certificate.

**No second device?** Copy the link of the page and open it in another tab. If your computer has no camera, start Chrome with `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`: it plays a test picture and beeps.

Reload the page to see a change: automatic updates are off, because they would erase recordings that are not saved yet.

## Check your change

| Command | What it does | When |
|---|---|---|
| `npm run types` | Checks the types | Always |
| `npm test` | Fast tests, no camera or network | Always |
| `npm run test:e2e` | Connects two real browser pages; needs internet | If you touch the link, the camera or the recording |

For the last one, install the browser once: `npx playwright install chromium`. GitHub runs the first two on every pull request.

## Propose it

1. For a new feature, open an issue first, so nobody works for nothing. For a bug or a typo, go straight to the pull request.
2. Create a branch: `git switch -c fix/short-name`.
3. Write the commit message as `type: what changes`, with `feat`, `fix`, `docs`, `test` or `refactor`.
4. Open the pull request. Say what you tested, and on which devices.

## Rules of the project

- **Simple first.** Anybody should understand each screen without help.
- **Respect.** A device may ask the other one to open its camera or microphone; only the person holding it can accept. A change that breaks this is refused.
- **Nothing on a server.** No account, no tracking, no upload.
- **Never trust the other device.** Everything received is checked before use.
- **Every language.** The texts are in `src/i18n/`, one file per language; TypeScript refuses a missing translation. For a language you do not speak, do your best and say so.
- **Short files.** Under 300 lines, with a comment above each function saying what it does and why. Existing comments are in French; English is fine for yours.
- **Folder READMEs.** Add your new file to the README of its folder.
- **New dependency?** Ask in an issue first.

Each file starts with its author. Keep that line; add yours below as `@ Modified by` if you wish.

How the code is organized: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
