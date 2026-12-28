# Filme-moi

[Français](README.fr.md) · **[Open the app](https://jorgo69.github.io/filme-moi/)**

Use another device as a camera or a microphone, in the browser. Two computers, two phones, or one of each. Nothing to install, no account.

![Home page: a QR code to connect the other device](docs/home.png)

1. Open the page on the device that shows the picture: a QR code and a link appear.
2. Scan the code, or open the link, on the other device.
3. Choose "Film" or "Sound only". It arrives live, with the same buttons on both sides.

## What it does

- Front or back camera, or sound only
- Sound from one device, the other, both or none
- Recording and photos, started from either device, saved as files
- A text to read while filming, scrolling at reading speed, never in the video
- English and French

## Privacy

- Picture and sound go straight from one device to the other (WebRTC). They never pass through a server of ours: there is none.
- Public relays help the two devices find each other, with encrypted data ([Trystero](https://github.com/dmotz/trystero)). They and a Cloudflare service see the internet address of the devices, nothing else.
- The QR code and the link contain the secret: do not show them in public.
- Nobody can open from a distance a camera or a microphone that you did not open yourself.

## Limits

- It is not a webcam for Zoom or Meet: a website cannot create one. [OmniCam](https://github.com/Orest-Z/OmniCam) does.
- Made for two devices on the same Wi-Fi. Elsewhere, some networks block the direct link.
- A recording or a photo stays in the page until you press "Save". Closing the page before loses it.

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
- [ ] A link to use the picture in OBS
- [ ] Install as an app (PWA)
- [ ] Picture settings: brightness, zoom, background

## License

[MIT](LICENSE), Ibra Le Jorgo
