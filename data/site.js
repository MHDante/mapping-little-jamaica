// Site text and palettes: everything about the look and the words of the
// shell lives here, so it can be edited in one place.
//
// The wordmark and palettes are still stand-ins; the bio is from Marcus
// Pereira's walking tour ("About Little Jamaica") and Reclaim Rebuild Eg
// West's own description of itself.

export const SITE = {
  // The wordmark stands in for a logo: two lines of text.
  wordmark: ["Mapping", "Little Jamaica"],
  tagline: "Our past. Our present. Our future.",

  // Short bio shown in base mode. One string per paragraph.
  bio: [
    "Little Jamaica, also known as “Eg West”, “Eglinton West” or simply “Eglinton”, is a three-kilometre stretch along Eglinton Avenue West, from Keele Street to Marlee Avenue in Toronto. Since the 1960s the neighbourhood has been a home and place of belonging for Caribbean and African communities, developing into a vibrant cultural and commercial hub.",
    "In recent years Little Jamaica has undergone significant change, shaped by intensifying gentrification, prolonged transit construction and the impacts of the COVID-19 pandemic. Despite these challenges, the community continues to endure as one of Toronto's vital ethnic enclaves, contributing to the cultural life and multicultural character of the city.",
  ],

  // Who the words come from, shown under the bio. `links` open in a new tab.
  credit: {
    text: "The stories on this map come from Marcus Pereira's Little Jamaica Walking Tour and his Little Jamaica Resistance Archive. Marcus is a lifelong resident of Little Jamaica and the founder of Reclaim Rebuild Eg West (RREW): founded in 2020, a Toronto-based, youth-led advocacy group dedicated to preserving the vibrant cultural heritage of Little Jamaica.",
    links: [
      { label: "@reclaimrebuildegwest on Instagram", url: "https://www.instagram.com/reclaimrebuildegwest/" },
      { label: "About Reclaim Rebuild Eg West", url: "https://www.reclaimrebuildegwest.com/about" },
      { label: "The Little Jamaica Heritage Zine Project", url: "https://www.reclaimrebuildegwest.com/little-jamaica-heritage-zine-project" },
    ],
  },

  // The invitation card that starts the tour (it always starts with the first
  // narrative in data/narratives.js).
  invitation: {
    title: "Take the tour",
    text: "Walk through Little Jamaica in four parts: its blocks, its history, its community spaces, and the barriers and challenges it has faced.",
    button: "Start the tour",
  },

  // Words on the bottom-slot button in base mode.
  startButton: "Start tour",
};

// Palettes. One for base mode plus one per narrative; a narrative picks its
// palette by name in data/narratives.js. The shapes of the UI never change,
// only these colours. Keep `ink` and `muted` readable on `bg` and `surface`
// (aim for 4.5:1 or better), and `accentInk` readable on `accent`.
//
//   bg        column / panel background
//   surface   cards, list rows, the caption and bottom slot
//   raised    hover and selected rows
//   line      thin borders
//   ink       main text
//   muted     secondary text
//   accent    buttons, highlights, focus ring
//   accentInk text on accent
//   pip       pip colour on the map for this narrative
//   mapBg     what shows around the clipped 3D model
export const PALETTES = {
  base: {
    bg: "#14201a", surface: "#1d2c24", raised: "#27392f", line: "#35493d",
    ink: "#f7f1e3", muted: "#c9c1ad",
    accent: "#f2b632", accentInk: "#1a1408",
    pip: "#f2b632", mapBg: "#0f1612",
  },
  blocks: {
    bg: "#2a1712", surface: "#3a2119", raised: "#4a2b20", line: "#5c3a2c",
    ink: "#fbeee4", muted: "#e3c6b4",
    accent: "#f0834f", accentInk: "#1f0d06",
    pip: "#ff9a64", mapBg: "#1a0f0b",
  },
  history: {
    bg: "#22182a", surface: "#30233b", raised: "#3d2d4b", line: "#4e3b5e",
    ink: "#f8eefc", muted: "#d8c6e2",
    accent: "#f4a259", accentInk: "#22140a",
    pip: "#ffb877", mapBg: "#150f1a",
  },
  community: {
    bg: "#0f2622", surface: "#163631", raised: "#1e4640", line: "#2a5850",
    ink: "#eafaf4", muted: "#b8dccf",
    accent: "#5cd6a6", accentInk: "#062019",
    pip: "#6fe3b4", mapBg: "#0a1916",
  },
  barriers: {
    bg: "#1a1d2b", surface: "#252a3d", raised: "#30364d", line: "#3e4560",
    ink: "#eef0fa", muted: "#c5c9de",
    accent: "#ff7a6b", accentInk: "#2a0a06",
    pip: "#ff8c7e", mapBg: "#10121b",
  },
};
