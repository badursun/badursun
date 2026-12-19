# Maintaining the profile gallery

Each card uses a 16:9 WebP file and an entry in [projects.json](projects.json). The order in each array is the order on the profile. Products & Ventures uses three columns. The other sections use two. A single card in the final row is centered.

## Add or edit a project

1. Pick `building`, `ventures` or `archives`. Add an entry like the one below or edit the existing entry.
2. Save the matching cover as `gallery/example-project.webp`. Use a unique lowercase ID with digits or hyphens as needed.
3. Run `node gallery/build.mjs` from the repository root. Review `git diff` and commit the cover, catalog and updated README together.

```json
{
  "id": "example-project",
  "name": "Example Project",
  "url": "https://example.com/",
  "description": "A short sentence about what the project does."
}
```

The script uses only Node.js built-ins. It replaces the HTML inside the three pairs of gallery comments. Edit other profile text directly in the root README.

## Art direction

Use the project icon or screenshot as a reference. Turn its most distinctive feature into one small physical object. Choose one accent color from the brand. Use a period-appropriate object for an archive without a logo.

> Create one landscape 16:9 illustration in a unified gallery of miniature machines for a software engineer's portfolio. Art direction: a physical industrial design collectible shot in a premium dark studio. Single centered three-quarter view, from slightly above, seeing front and right faces. A slim dark graphite rounded-square tabletop plinth with chamfered edges, tiny metal fasteners and one thin inset accent light tracing the perimeter, all resting on a seamless almost-black charcoal surface. Center ONE sculptural miniature on the plinth. The whole assembly floats visually in generous empty negative space: it occupies only the middle 54% of the image width and 76% of the height, fully visible with space above and below, centered horizontally and vertically. Soft large white key light upper left, distinctive colored rim light and soft color spill on dark floor behind. Crisp silhouette legible at thumbnail scale, exquisite tactile detail in milled aluminum, translucent acrylic and enamel. Restrained, engineered, photographic CGI, no typography, no words, no labels, no watermark, no background details, no border.

For example, use a white ceramic padlock with six blue dots and an inset countdown ring for Mac2FA. Keep all titles and descriptions in HTML.

The original artwork, references and project prompts live in the local `artwork/` folder, excluded from Git. Export a 16:9 source at the same size as the existing covers with the WebP command-line tool.

```sh
cwebp -resize 896 504 -q 88 -m 6 artwork/example-project.png -o gallery/example-project.webp
node gallery/build.mjs
```
