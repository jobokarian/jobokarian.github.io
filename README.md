# jobokarian.github.io
Personal portfolio page.

Plain HTML, CSS and JavaScript. There is no build step: open `index.html` in a browser to preview it.

## Editing

- The main page is `index.html`. Each project or job has its own page in `projects/`, shown as a panel over the main page. Its close button points at its group.
- The title, date, summary and tags of an entry appear both on its card in `index.html` and on its own page, so change both.
- Skills: a tag links to a skill by its text, so spell it the same in the skills section, on the card and on the page.
- Photos: put the file in `assets/images/`. A comment in each page shows where to paste the photo and the line to use. On a card, paste this as the first line inside `<article class="card">`:

      <div class="photo"><img src="assets/images/my-photo.jpg" alt="Describe the photo"></div>


## Adding a project

1. Copy a page in `projects/` and give it a new name.
2. In the copy, fill in the text and update the title, description and addresses in the `<head>`. Point the `iframe` and the close button at the entry's group, such as `../index.html#aza`.
3. In `index.html`, copy an `<article class="card">` block into the right group and point its link at the new page.

## Groups

A group is a club, job or team that holds several entries. In `index.html` each one is a `<section class="group">`.

- To add one, copy a whole section and give it a new `id`. The `id` is its link, such as `index.html#aza`.
- To give a group with no entries its first one, add `<div class="cards"></div>` after its header and put the card inside.
- A group is hidden while a skill filter matches none of its entries.

## Files

- `assets/style.css` has the colours at the top, light mode first and dark mode second.
- `assets/share.png` is the image shown when a link is shared (1200 by 630 pixels).
- `assets/site.js` runs the skill filter and opens each project page as a panel over the main page.
- `.nojekyll` tells GitHub Pages to serve the files as they are.
