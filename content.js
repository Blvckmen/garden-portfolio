/* ------------------------------------------------------------------
   This is the only file you need to edit.

   Three rules:
   1. Keep words inside the 'quotes'. If your words contain ' use "double quotes".
   2. Keep the comma at the end of each line.
   3. If the page stops working, undo your last change. It is nearly always a missing comma or quote.

   Tomi Lindqvist is made up. Replace every word with your own.

   Garden portfolio template.
   Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence.
------------------------------------------------------------------- */
window.PORTFOLIO = {

  // Your name stands in the sand in giant letters, one word per line.
  // For a different split, use | : 'Ana Maria|Lopez'
  name: 'Tomi Lindqvist',
  intro: 'I design small, quiet tools for music, maps and gardens.',
  start: 'Walk the garden',

  // Colours: 'dawn', 'moss' or 'rose'. Each one has a night, with fireflies.
  colours: 'dawn',
  // 'auto' follows the visitor's device. Or choose 'day' or 'night'.
  light: 'auto',
  // Visitors can change the colours from the menu. Set to false to hide that.
  chooseColours: true,

  // Everything in the garden, in the order people walk past it. Three to ten things look best.
  // To add one, copy a whole { ... }, block, paste it below, and give it a new id.
  //
  //   id        a short word with no spaces, different for each. It's also the link: yoursite.com/#tiles
  //   name      its short name
  //   shape     the sculpture: rings, tiles, bus, flower, screen, stones, lantern or ribbon
  //   colour    the sculpture's main colour
  //
  // Then use any of these:
  //   title     the first line, in large type
  //   text      your paragraphs
  //   picture   a picture across the top. A 'screen' sculpture also shows it in the garden
  //   alt       what the picture shows, for people who can't see it
  //   pictures  a set of pictures. A 'screen' sculpture shows the first four
  //   app       a page that opens over the garden, for things people can try
  //   facts     short details, such as the year
  //   email     shows your address, with a button to copy it
  //   links     buttons that open other pages
  garden: [
    {
      id: 'loop',
      shape: 'rings',
      name: 'Loop Garden',
      colour: '#E2472B',
      app: 'apps/loop-garden.html',
      title: 'A music loop you plant',
      text: [
        'Put a stone on a ring and it plays when the rake passes over it. Every note belongs to the same scale, so nothing you plant can sound wrong.',
        'I made it for my niece, who wanted to make music before she could read it.',
      ],
      facts: { Year: '2026', 'My part': 'Design and code', 'Made with': 'JavaScript and Web Audio' },
    },
    {
      id: 'tiles',
      shape: 'tiles',
      name: 'Tile Room',
      colour: '#1F7A6B',
      app: 'apps/tile-room.html',
      title: 'One tile, endless floors',
      text: [
        'Every square is the same tile, turned one of four ways. Turn a few by hand, or shuffle them all, then save the pattern to print.',
      ],
      facts: { Year: '2025', 'My part': 'Design and code', 'Made with': 'JavaScript and SVG' },
    },
    {
      id: 'night-bus',
      shape: 'bus',
      name: 'Night Bus',
      colour: '#2B3F9E',
      picture: 'images/night-bus.svg',
      alt: 'A route map with four thick coloured lines that meet at one station',
      title: 'A bus map for people who are tired',
      text: [
        'After midnight a city has far fewer buses, but its maps still show every daytime route. This one shows only what is running now.',
        'I rode all four routes and asked people at the stops what they needed. Almost everyone said the same thing: when is the last one home? So the last bus is the largest thing at every stop.',
      ],
      facts: { Year: '2025', 'My part': 'Research and design', For: 'A student project' },
    },
    {
      id: 'seeds',
      shape: 'flower',
      name: 'Seed Packets',
      colour: '#F2A81D',
      picture: 'images/seeds.svg',
      alt: 'Three seed packets, each with a large simple drawing of the plant inside',
      title: 'Packets that tell you when to plant',
      text: [
        'The date matters more than the flower, so the months run along the top edge of each packet. File them in a box and the next one to plant is always at the front.',
      ],
      facts: { Year: '2024', 'My part': 'Packaging and drawing' },
    },
    {
      id: 'sketches',
      shape: 'screen',
      name: 'Sketches',
      colour: '#8A3F78',
      title: 'Drawings between projects',
      pictures: [
        { file: 'images/sketch-hills.svg', alt: 'Rows of hills in evening colours', caption: 'Hills, from the train' },
        { file: 'images/sketch-pond.svg', alt: 'Rings of water around three stones', caption: 'Three stones, one pond' },
        { file: 'images/sketch-stairs.svg', alt: 'Stairs that climb in two directions', caption: 'Stairs, both ways' },
        { file: 'images/sketch-fruit.svg', alt: 'A bowl holding five round fruits', caption: 'What was left on Friday' },
      ],
    },
    {
      id: 'about',
      shape: 'stones',
      name: 'About me',
      colour: '#5566B8',
      title: "Hello, I'm Tomi",
      text: [
        'I trained as a gardener, then taught myself to code during one very wet winter. I still think about both in the same way: decide what the space is for, then take things out until it works.',
        'I work alone and with small teams, usually on things people use with their hands full.',
      ],
      facts: { Lives: 'By the sea', 'Good at': 'Interfaces, prototypes, pruning', Free: 'From March' },
    },
    {
      id: 'contact',
      shape: 'lantern',
      name: 'Say hello',
      colour: '#F0563F',
      title: 'What are you making?',
      text: ["Tell me what it is, who it's for and when you need it."],
      email: 'tomi@example.com',
      links: [
        { name: 'GitHub', url: 'https://github.com/' },
        { name: 'LinkedIn', url: 'https://www.linkedin.com/' },
      ],
    },
  ],

  // A small link in the menu to the person who designed this template. Set to false to remove it.
  credit: true,
};
