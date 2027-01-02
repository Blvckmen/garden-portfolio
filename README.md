# Garden: a 3D portfolio you walk through

**[Try it live](https://blvckmen.github.io/garden-portfolio/)**, on a phone or a computer.

A free portfolio website for designers, developers and anyone who makes things. Your name stands in giant letters in a raked sand garden. Each project is a moving sculpture. Visitors walk from one to the next, and can rake the sand themselves.

![A sand garden at dawn. The name Tomi Lindqvist stands in large blue letters, with seven sculptures around it and a red tree behind](images/preview.jpg)

![The same garden at night, with the letters lit from below](images/preview-night.jpg)

- **One file to edit.** Your words, links, pictures and colours are all in `content.js`. You don't need to know any 3D.
- **Your name in 3D**, made from what you type, in any Latin alphabet.
- **Eight sculptures** to choose from, and each takes your colour. The folding screen shows your own pictures.
- **Sand that behaves like sand.** The lines curve round everything you add. Visitors can drag a rake through them, and the marks slowly fade.
- **Three colour sets**, each with a night, fireflies and lanterns.
- **Your work can run inside it.** Put a web app or prototype in the garden and people can try it there.
- **Made for thumbs.** Swipe quickly to walk to the next piece, drag slowly to rake the sand, and swipe up at the start to go in.
- **Everyone can use it.** It works on phones and with a keyboard, and respects reduced motion. People without 3D get the same portfolio as a well-made ordinary page.
- **No build step, no tracking**, and nothing loaded from other sites.

Tomi Lindqvist, the person in the example, is made up. So are the projects.

## Make it yours

1. Press **Use this template** at the top of this page, or download the ZIP.
2. Double-click `index.html` to see it in your browser.
3. Open `content.js` in any text editor. Change the words, save, and reload the page.
4. Put your pictures in the `images` folder and use their names in `content.js`, such as `'images/my-project.jpg'`.
5. Change the marked lines at the top of `index.html`. Search engines and shared links read those. One of them is the picture people see when your link is shared: put your own address there, and your own picture in `images/preview.jpg`.

If the page says there's a mistake in `content.js`, undo your last change. It's nearly always a missing comma or quote.

Pictures on the folding screen only show once the site is online, because browsers don't let 3D scenes read pictures from a folder. To see them on your computer, run `python -m http.server` in this folder and open http://localhost:8000.

**If something's wrong,** a yellow box tells you what: a picture that can't be found, a misspelt word, or a name left over from the example. Only you see it, on your own computer. With Node installed, `node check.js` gives the same list.

### Or let an AI assistant do it

Open the project in any AI assistant that can edit files, and paste this. It has its own guide in `AGENTS.md`.

```
Read AGENTS.md in this project, then help me make this portfolio mine.
Ask me for what you need, a few questions at a time. Use only what I tell you: don't invent clients, numbers, quotes or awards.
When you've finished, run the checker and tell me what's still sample text.
```

### Add a project

Copy this into the `garden` list, and give it its own `id`:

```js
{
  id: 'my-project',
  name: 'My project',
  shape: 'ribbon',
  colour: '#1F7A6B',
  title: 'One line that says what it is',
  text: ['First paragraph.', 'Second paragraph.'],
  picture: 'images/my-project.jpg',
  alt: 'What the picture shows',
  facts: { Year: '2026', 'My part': 'Design' },
  links: [{ name: 'See it live', url: 'https://example.com' }],
},
```

The garden rearranges itself. Three to ten projects look best. Each has its own link, such as `yoursite.com/#my-project`.

### Choose a sculpture

| `shape` | What it is |
| --- | --- |
| `rings` | Rings that turn inside each other |
| `tiles` | A wall of tiles that turn over in waves |
| `bus` | A small bus on its round, with lights after dark |
| `flower` | A flower that opens and closes |
| `screen` | A folding screen that shows your pictures |
| `stones` | Balanced stones |
| `lantern` | A paper lantern that lights the sand at night |
| `ribbon` | One long ribbon with no end |

To make your own, add a function to `sculptures.js`. The note at the top explains what it needs.

### Run an app in the garden

Put the app's files in the `apps` folder and add `app: 'apps/my-app/index.html'` to its entry. A full web address works too, but many websites refuse to open inside another page. If it stays blank, use a link instead.

### Change the colours

Set `colours` in `content.js` to `dawn`, `moss` or `rose`. To make your own, edit `MOODS` in `scene.js` for the garden and the lists at the top of `style.css` for the words and panels.

## Put it online for free

**GitHub Pages:** in your copy, open Settings, then Pages. Under "Deploy from a branch", choose `main` and save. Your address appears there after a minute or two.

**Netlify, Vercel or Cloudflare Pages:** connect your copy. There is no build command, and the folder to publish is the main one.

## The files

| File | What it does |
| --- | --- |
| `content.js` | Everything you write. The only file you need to edit |
| `check.js` | Finds mistakes in `content.js` while you're editing |
| `AGENTS.md` | A guide for AI assistants |
| `index.html` | The page, and the text search engines read |
| `style.css` | Panels, words and their colours |
| `garden.js` | The card, menu, links and the page version |
| `views.js` | What goes inside each card |
| `scene.js` | The world: light, water, hills, tree, letters, camera and rake |
| `sand.js` | The sand |
| `sculptures.js` | The sculptures |
| `lib/` | three.js, and the letters in 3D |
| `apps/` | Two example apps: a music loop and a tile pattern maker |

On slower devices the garden lowers its own quality. To test one level, add `?quality=0`, `1` or `2` to the address. To see the page version, add `?page`.

## Licence

MIT. Use it for anything, paid work included, and keep the `LICENSE` file with the code. You can remove the "Design by" link: set `credit: false` in `content.js`.

It includes [three.js](https://threejs.org), under the MIT licence in `lib/three-LICENSE.txt`. The font is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License in `fonts/LICENSE.txt`. `lib/letters.js` is made from it and is under the same licence.

Designed and made by [Daniel Obeng](https://danielobeng.dev).
