# Grainhouse

A single-file browser app (`index.html`, no build, no dependencies) with two modes:

- **Texture**: open any image, stack texture layers on it (13 blend modes, ink colour or the texture's own colours, scale, rotate, shift, contrast, mirror), or use *Distress* to eat the texture into the image. Export PNG/JPG at full resolution.
- **Studio**: a layered painting canvas. Ten original stamp brushes (pen, pencil, dry ink, airbrush, marker, charcoal, gouache, spray, stipple, halftone) with pen pressure, StreamLine smoothing, grain textures and editable settings; layers with opacity, blend modes, alpha lock, merge, duplicate; fill, eyedropper, undo/redo, pinch zoom, two-finger-tap undo.

## Textures

Twelve original tileable textures are generated in the browser, so it works right away.

For True Grit Texture Supply freebies: download them from
https://www.truegrittexturesupply.com/pages/free-brushes-for-procreate-photoshop-affinity-clipstudio-and-more
and press **Import textures** (or drop the files). Images, `.zip`, and Procreate `.brushset` / `.brush` files are read; brushsets become Studio brushes with their own shape and grain. Their license does not allow redistribution, so no True Grit files are bundled in this repo; imports stay in your own browser (IndexedDB). Photoshop `.abr` files are not supported.
