# Filme-moi

[Français](README.fr.md) · **[Open the app](https://jorgo69.github.io/filme-moi/)**

Use another device as a camera or a microphone, in the browser. Two computers, two phones, or one of each. No account, and nothing you must install.

![Home page: a QR code to connect the other device](docs/home.png)

1. Open the page on the device that shows the picture: a QR code and a link appear.
2. Scan the code, or open the link, on the other device.
3. Choose "Film" or "Sound only". It arrives live, with the same buttons on both sides.

## What it does

- Front or back camera, or sound only
- Sound from one device, the other, both or none
- Recording and photos, started from either device, saved as files
- The picture and the sound in OBS, with a link to paste once
- A text to read while filming, scrolling at reading speed, never in the video
- Can be installed as an app, on a phone or a computer
- Brightness, contrast and zoom, from either device
- Background: blurred or one plain color
- English, French, Spanish and Portuguese

## Privacy

- Picture and sound go straight from one device to the other (WebRTC). They never pass through a server of ours: there is none.
- Public relays help the two devices find each other, with encrypted data ([Trystero](https://github.com/dmotz/trystero)). They and a Cloudflare service see the internet address of the devices, nothing else.
- The OBS link has its own secret and only allows watching. It is kept in your browser if you use it; "Stop using OBS" erases it.
- The QR code and the link contain the secret: do not show them in public.
- Nobody can open from a distance a camera or a microphone that you did not open yourself.

## Limits

- It is not a webcam for Zoom or Meet: a website cannot create one. The virtual camera of OBS, or [OmniCam](https://github.com/Orest-Z/OmniCam), can.
- Made for two devices on the same Wi-Fi. Elsewhere, some networks block the direct link.
- OBS receives the picture from the page that shows it: keep that page open. The OBS button appears on wide screens only.
- A recording or a photo stays in the page until you press "Save". Closing the page before loses it.

## Picture settings

The settings apply to the screen, recordings, photos and OBS. The zoom uses the camera itself when it can, which is sharper; otherwise the picture is enlarged. The first change during a recording starts another file; the next ones stay in it.

## Change the background

In the picture settings of the device that shows the picture, choose "Blurred" or "Plain". It applies to the screen, recordings, photos and OBS.

- The picture is processed on your device, never sent elsewhere. The tool, about 6 MB, is loaded the first time only if you use it.
- It needs a graphics card. If the device is too slow, the normal background comes back and a message says so.
- Edges are not perfect, mostly around hair and moving hands.

## Install it as an app

Optional: it adds an icon and opens without the browser bars.

- **Chrome, Edge, Brave:** press "Install the app" on the home page.
- **iPhone, iPad:** press "Share", then "Add to Home Screen".

The app opens without internet, but connecting two devices still needs it for a moment.

## Use it in OBS

1. While live, press the "Send to OBS" button and copy the link.
2. In OBS, add a "Browser" source and paste the link in "URL". Width 1920, height 1080.
3. Tick "Control audio via OBS" to get the sound.

The buttons and the text to read never appear. When the camera is off, the source is transparent.

## Run it

Needs Node 22.

```bash
npm install
npm run dev
```

Open `https://localhost:5443`. The certificate is local, so the browser shows a warning: this is normal during development. If a firewall is on, allow port 5443 on your local network.

## Contribute

Help is welcome, in English or in French.

- [CONTRIBUTING.md](CONTRIBUTING.md): set up, test and propose a change
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how it works, and where to change what
- [Good first issues](https://github.com/Jorgo69/filme-moi/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22): small tasks to start with

## Roadmap

- [x] Live picture and sound, between any two devices
- [x] Choice of the sound
- [x] Recording and photos
- [x] Text to read while filming
- [x] A link to use the picture in OBS
- [x] Install as an app (PWA)
- [x] Picture settings: brightness, contrast, zoom
- [x] Background: blurred or plain

## License

[MIT](LICENSE), Ibra Le Jorgo. The background uses MediaPipe, by Google ([Apache 2.0](public/mediapipe-license.txt)).
