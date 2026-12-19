# Editing the profile

The root README and SVGs are generated. Use Node.js 20 or later and run these commands from the repository root.

```sh
npm ci
npm run preview
```

Open `profile-preview.html` to compare the two handwriting options, layouts and themes. Changing these controls only changes the preview. The preview approximates GitHub’s profile width and spacing.

- Edit [profile.json](../profile.json) for the opening note, name, headings, section order, timeline, stack, tools, footer and links. Set `theme.handwriting` to `caveat` or `nothing-you-could-do`. The underline follows `intro.highlight` when that phrase fits on one line.
- Edit [projects.json](../gallery/projects.json) and the WebP covers for projects. See the [gallery guide](../gallery/README.md).
- Run `npm run build` to regenerate the README and artwork without opening a preview. Check the diff and include generated files when committing changes. No build step runs on GitHub.

The opening note, headings and timeline have three layouts. The profile uses HTML picture sources to account for the sidebar. The SVGs contain font outlines and accessible text alternatives. Keep new copy short and review the phone view, especially for long names. Font coverage is Latin. The hand lettering is typeset, including the first name.

## Type and artwork

The build uses Fontkit and Fontsource packages pinned in the lockfile. The handwriting choices are Caveat and Nothing You Could Do. Manrope and IBM Plex Mono provide the headings, body and technical details. Font license files are in [licenses](licenses). The computer sketch and line icons are in [art.mjs](art.mjs).
