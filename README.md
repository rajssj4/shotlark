# Shotlark

An app screenshot design studio with an original editorial identity, built with Next.js App Router, React, TypeScript, and Tailwind CSS. Scaffolded using the official `create-next-app` CLI.

## Run locally

```sh
npm install
npm run dev
```

- Home: http://localhost:3000
- Studio: http://localhost:3000/studio

## What works

- Three designed layouts plus a **Blank screen** layout for screenshot-only exports, six color palettes, and applying a look across a collection.
- Headlines, supporting text, colors, type size, device scale, and device frames.
- Screenshot upload or drag-and-drop (PNG, JPG, WebP; 10 MB per image).
- Up to ten screens with duplication, deletion, ordering, and a storyboard.
- Focus and overview modes, zoom, grouped undo/redo, and keyboard shortcuts.
- Full-resolution PNG export and whole-collection ZIP export.
- iPhone 6.9-inch (1320 × 2868), iPhone 6.5-inch (1242 × 2688), Android (1080 × 1920), and iPad (2048 × 2732) portrait presets.
- Browser persistence and portable JSON project import/export. Imported projects can be undone.
- Responsive studio with separate design, canvas, and editing views on mobile.

The same SVG component renders the preview and the exported PNG, including device framing and uploaded images. The demo app and illustrations are original SVG artwork. UI fonts are bundled locally; artwork uses system Georgia/Arial so exported images match the preview on the same device.

## Screenshot-only exports

Choose **Blank screen** in the design library and upload an app screenshot. This layout contains no text, frame, shadows, or demo artwork. The default **Keep full image** mode preserves the complete image and its proportions, using the chosen canvas color for any extra space. **Fill canvas** crops centered edges to fill the target dimensions without stretching. Empty screenshot-only screens cannot be exported until an image is added.

PNG exports use an opaque RGB canvas, flattening transparent uploads onto the canvas color. Browser tests verify actual PNG dimensions, 8-bit RGB encoding with no alpha channel, and edge pixels in both fit modes. Blank layout settings also persist in JSON projects; older project files remain supported.

The portrait presets and opacity requirements were checked against [Apple’s screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) and [Google Play’s screenshot requirements](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en). Select the preset for the device category you are submitting. Image export does not validate your app content or whether a store listing has all required assets.

## Project structure

- `src/app/page.tsx`: product home page.
- `src/app/studio/page.tsx`: studio route.
- `src/components/studio.tsx`: editing workspace and controls.
- `src/components/shot-artwork.tsx`: shared SVG renderer.
- `src/lib/project.ts`: document model, presets, and import validation.
- `src/lib/export.ts`: image processing, PNG rendering, and ZIP export.
- `src/hooks/use-project.ts`: persistence and grouped history.
- `tests/studio.spec.ts`: browser interaction and export tests.

## Validate

```sh
npm run lint
npx tsc --noEmit
npm run build
npx playwright test
```

The browser tests use installed Google Chrome. The runner starts a local server if one is not already running. Visual review screenshots and sample exports are written to `artifacts/` (gitignored).

## Current scope

This is a local-first MVP. Accounts, billing, cloud synchronization, automatic localization, and direct store publishing are not implemented. Browser storage has a size limit; the studio reports storage errors and supports downloading a portable project backup. Uploaded images fill the device display and may be cropped. Store size presets are explicit dimensions, not automatic submission validation.

The prior Framecraft prototype remains in the parent directory. Shotlark is a new, independent Next.js project. The abandoned Reelune scaffold was removed.

Shotlark is the working brand name. Preliminary exact-name product searches found no matches; domain and trademark availability have not been verified.
