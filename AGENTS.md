# Garden: a guide for AI assistants

This is a portfolio website for anyone who makes things, from apps to packaging. It's plain HTML, CSS and JavaScript, with nothing to install or build. This guide describes the project. The person you're helping decides what happens to it.

## What to change

| File | Change |
| --- | --- |
| `content.js` | All the words, colours and lists. Nearly everything happens here |
| `images/` | Their pictures |
| `index.html` | Only the marked lines at the top: the title, the description and the picture for shared links |

Leave the other files alone unless they ask for something `content.js` can't do.

## Three jobs

1. **Review.** Look at what they have and say what fits. Change nothing.
2. **Fill in.** Ask for what's missing, write `content.js`, then run the checker.
3. **Match their colours.** Change the colours in `content.js`, then look at the words on top of them and make sure they're easy to read.

## What to ask for

- Name and one sentence about what they do
- Three to ten projects: a short name, a title, one or two paragraphs
- A picture for each project that has one
- Email and links

Ask a few questions at a time. If they have a CV, an old site or a folder of work, offer to start from that.

## Rules

- Use only facts they gave you. Leave something out if it's missing. Never invent a client, number, quote, award or date.
- Tomi Lindqvist and the projects are made up. Replace every word of it, and every sample picture.
- Describe each picture in `alt`, for people who can't see it. Look at the picture first. If you can't, ask.
- Keep the quotes and commas. If the words contain ' then use "double quotes".
- File names are case-sensitive on a live site: `Photo.JPG` and `photo.jpg` are different files.
- Three to ten things look best, including "about" and "contact".
- Give each project a different `shape`. Use `screen` for a set of pictures and `lantern` for contact.
- `app` opens a page over the garden. Use it only for something people can really try.

It doesn't suit large sets of photos.

## Every setting

The notes in `content.js` and the tables in README.md explain each setting. This is the full list, from `check.js`. A word with ! has to be filled in. Never guess a word that isn't here.

```js
const KNOWS = {
  name: need, intro: any, start: any, colours: one('dawn', 'moss', 'rose'), light: one('auto', 'day', 'night'), chooseColours: 'yes', credit: 'yes',
  garden: list({ id: need, name: need, shape: one('rings', 'tiles', 'bus', 'flower', 'screen', 'stones', 'lantern', 'ribbon'), colour: 'colour', title: any, text: any, picture: 'file', alt: any, pictures: list({ file: 'file!', alt: any, caption: any }), app: 'file', appButton: any, facts: 'facts', email: 'email', links }),
};
```

## Before you say it's finished

1. Run `node check.js`. A misspelt word, a missing picture and leftover sample text all show up. Fix each one and run it again. Without Node, open the site on the computer and read the yellow box.
2. Look at it: run `python -m http.server` in this folder and open `http://localhost:8000`. Try a phone-sized window too.
3. In `index.html`, the title, description and picture for shared links are theirs. `images/preview.jpg` is a picture of their site.
4. Press every link and the email button.
5. Tell them what is still sample text, and what you couldn't check.

## Ask first

- Before you install anything, or put the site online.
- Never ask for passwords or access keys, and never save them in these files.
