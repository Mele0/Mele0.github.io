# Alex Melendez Ramos

[Academic website](https://mele0.github.io/) with an animated London skyline and twelve research illustrations.

## Local preview

Run `python3 -m http.server 8000` from the repository root and visit [localhost](http://localhost:8000). GitHub Pages serves the files on `main` directly. There is no build step.

## Artwork

- [London](assets/london.js) draws Westminster, the London Eye and the Thames. It caches the static layers, rearranges the scene for narrow screens and uses London time for the clock.
- [Research Pixels](assets/thumbs/pixels.js) handles drawing, timing and visibility. Each project has a separate script and an eight-second animation at 160 × 120 pixels. The illustrations are schematic. They use no patient records.
- [Page controls](assets/page.js) handle the sky palette, motion preference and gallery. Select a thumbnail to open its illustration. Use the arrow keys to browse or adjust the focused timeline. Escape closes the viewer.
- PNG stills exported from the canvases provide previews when scripting is disabled. The animated artwork uses Canvas 2D and vanilla JavaScript.

The gallery covers [Biomedical](https://mele0.github.io/#biomedical), [Energy](https://mele0.github.io/#energy), [Datasets](https://mele0.github.io/#datasets), [Finance](https://mele0.github.io/#finance) and [Astrodynamics](https://mele0.github.io/#astrodynamics). Standalone GIFs are available for [Long COVID transcriptomics](assets/thumbs/transcriptomics.gif), [UK Biobank phenotype prediction](assets/thumbs/phenotype.gif), [Breast cancer study](assets/thumbs/disparities.gif), [EPC Mirage](assets/thumbs/epc.gif), [Polybitrage](assets/thumbs/polybitrage.gif) and [ACDS](assets/thumbs/acds.gif). The website renders each animation directly in Canvas and loads the GIFs only if opened separately.

The pixel-art research thumbnails were inspired by [Logan Mondal Bhamidipaty’s website](https://logan-mondal-bhamidipaty.com/) and [Canvas examples](https://github.com/FlyingWorkshop/logan-mondal-bhamidipaty/tree/main/assets/thumbs). The London scene and research artwork were drawn for this site.

Newsreader, Silkscreen and Source Sans 3 are self-hosted under the SIL Open Font License. See the [font licences](assets/fonts/). The [affiliation icons](assets/marks/) are informal pixel-art interpretations.
