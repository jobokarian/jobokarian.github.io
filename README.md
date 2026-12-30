# jobokarian.github.io
Personal portfolio page.

## Editing

- The main page is `index.html`. Each project or job has its own page in `projects/`, shown as a panel over the main page. Its close button points at its group.
- The title, date, summary and tags of an entry appear both on its card in `index.html` and on its own page, so change both.
- Skills: a skill is matched by its text, so spell it the same in the skills section, on the card and on the page. The skills section is a drop-down that starts closed; a comment there says how to start it open.
- Skill explanations: choosing a skill also shows its explanation above the projects. Each one is a `<details class="note">` under "Skill explanations" in `index.html`; copy one to add another, and spell the name in its `<summary>` like the tag. A skill without one just filters. Each skill has its own link, such as `index.html?skill=waterjet#projects`.
- Style and scripts: every page links to them with a version, such as `assets/style.css?v=5`. When you change `style.css` or any `.js` file in `assets/`, raise the number everywhere before pushing: replace `?v=5` with `?v=6` in all the `.html` files, including `tools/post.html`, which writes it into new posts. Otherwise visitors can get the new pages with their browser's old style for about 10 minutes.
- Photos: put the file in `assets/images/`. A comment in each page shows where to paste the photo and the line to use. On a card, paste this as the first line inside `<article class="card">`:

      <div class="photo"><img src="assets/images/my-photo.jpg" alt="Describe the photo"></div>

- Photo at the top: the main page shows a random horizontal photo from `photography.html` behind the name, so new horizontal photos join in by themselves. `data-focus` on a photo there, such as `data-focus="70% 60%"`, says which part to keep in view (across, then down). Without it, the middle is kept.

## Adding a project

1. Copy a page in `projects/` and give it a new name.
2. In the copy, fill in the text and update the title, description and addresses in the `<head>`. Point the `iframe` and the close button at the entry's group, such as `../index.html#aza`.
3. In `index.html`, copy an `<article class="card">` block into the right group and point its link at the new page.

## Adding photos and blog posts

Open `tools/post.html` in Chrome or Edge on a computer and choose this folder when it asks. Add photos or write a post there, and it saves everything in the right place. Then commit and push as usual.

It saves two smaller copies of each photo in `assets/photos/`, without the location or any other hidden data. The camera, lens and settings are written on the page instead, and show on hover or when a photo is open. Your original files are not changed.

Photos added together become one group with a shared caption, in the order they were taken. Groups are shown newest first, by the date in `data-taken`.

- To change a caption, or remove or reorder photos, edit the group's `<section class="set">` in `photography.html`. Each photo is a `<figure>` in it.
- To change a post, edit its page in `blog/`. Its title, date and summary also appear in `blog.html`.
- Tags are optional. Engineering and Photography always have a button on the blog. Any other tag gets a button once a post uses it, so spell it the same each time.
- To delete a post, delete its page in `blog/` and its `<article class="entry">` in `blog.html`.

## Groups

A group is a club, job or team that holds several entries. In `index.html` each one is a `<section class="group">`.

- To add one, copy a whole section and give it a new `id`. The `id` is its link, such as `index.html#aza`.
- To give a group with no entries its first one, add `<div class="cards"></div>` after its header and put the card inside.
- A group is hidden while the chosen skills match none of its entries. With several skills chosen, an entry shows if it has any of them.

## Files

- `assets/style.css` has the colours at the top, light mode first and dark mode second.
- `assets/share.png` is the image shown when a link is shared (1200 by 630 pixels).
- `assets/site.js` runs the skill filter and opens each project page as a panel over the main page.
- `photography.html` and `blog.html` are the photo gallery and the list of posts. `assets/photos.js` shows a photo large when it is chosen, and `assets/blog.js` runs the blog's tag buttons.
- `tools/post.html` is only for adding photos and posts. Nothing on the site links to it.
- `.nojekyll` tells GitHub Pages to serve the files as they are.
