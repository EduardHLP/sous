# PWA icons

`icon.svg` is the source. Run

```bash
# requires `rsvg-convert` (librsvg) or `inkscape`
rsvg-convert -w 192 -h 192 icon.svg -o icon-192.png
rsvg-convert -w 512 -h 512 icon.svg -o icon-512.png
rsvg-convert -w 180 -h 180 icon.svg -o apple-touch-icon.png
```

to (re)generate the PNG variants required by the PWA manifest and the
`apple-touch-icon` `<link>`.
