// Narratives, their stops, and the pips (places) in each stop.
//
// Edit this file by hand. It is plain JavaScript data: keep the commas and
// quotes, and keep every pip `id` unique across the whole file.
//
// The tour runs through NARRATIVES in the order listed here. Base mode lists
// every pip from every narrative.
//
// Narrative fields
//   id           short unique name, no spaces
//   title        shown in the UI
//   palette      a palette name from data/site.js
//   personality  how the narrative behaves: "steps" (previous / next) or
//                "history" (eras with a timeline scrubber). See
//                js/narratives/index.js to add another.
//   intro        a sentence shown at the top of the column
//   stops        the fixed structure the tour walks through (eras, for History)
//
// Stop fields
//   id, title, text
//   years        History only: the label under the era title, e.g. "1950-1970"
//   view         optional camera for this stop:
//                { lng, lat, heading, pitch, range }  (degrees, degrees, metres)
//                Without it the camera frames the stop's pips.
//   pips         the places in this stop
//
// Pip fields
//   id           unique, no spaces
//   name         shown in lists and on the map
//   lng, lat     position in degrees; must be inside the project boundary
//   year         History only: used to order pips in time
//   summary      one line under the name
//   description  one string per paragraph
//   facts        short factoids, one string each
//   street       optional: where to stand for "View from the street":
//                { lng, lat, heading }. Without it, the nearest Street View
//                panorama is used, facing the pip.
//
// ALL TEXT BELOW IS PLACEHOLDER. Coordinates are approximate.

const P = "Placeholder:";

export const NARRATIVES = [
  {
    id: "blocks",
    title: "Blocks",
    palette: "blocks",
    personality: "steps",
    intro: `${P} a sentence introducing the Blocks narrative goes here.`,
    stops: [
      {
        id: "eglinton-strip",
        title: "The Eglinton strip",
        text: `${P} the story of this stretch of Eglinton Avenue West goes here.`,
        pips: [
          {
            id: "eglinton-west-station",
            name: "Eglinton West station (now Cedarvale)",
            lng: -79.4357, lat: 43.6990,
            summary: `${P} one line about this place.`,
            description: [`${P} history of this place goes here.`, `${P} a second paragraph goes here.`],
            facts: [`${P} factoid one.`, `${P} factoid two.`],
          },
          {
            id: "randys",
            name: "Randy's",
            lng: -79.4427, lat: 43.6975,
            summary: `${P} one line about this place.`,
            description: [`${P} history of this place goes here.`],
            facts: [`${P} factoid one.`, `${P} factoid two.`],
          },
          {
            id: "raps",
            name: "Raps",
            lng: -79.4410, lat: 43.6978,
            summary: `${P} one line about this place.`,
            description: [`${P} history of this place goes here.`],
            facts: [`${P} factoid one.`],
          },
          {
            id: "eglinton-avenue",
            name: "Eglinton Avenue",
            lng: -79.4480, lat: 43.6964,
            summary: `${P} one line about the avenue.`,
            description: [`${P} history of the avenue goes here.`],
            facts: [`${P} factoid one.`, `${P} factoid two.`, `${P} factoid three.`],
          },
          {
            id: "monicas",
            name: "Monica's",
            lng: -79.4520, lat: 43.6956,
            summary: `${P} one line about this place.`,
            description: [`${P} history of this place goes here.`],
            facts: [`${P} factoid one.`],
          },
        ],
      },
      {
        id: "blocks-stop-2",
        title: "Placeholder stop two",
        text: `${P} text for the second stop goes here.`,
        pips: [
          { id: "blocks-2a", name: "Placeholder place A", lng: -79.4400, lat: 43.6930,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "blocks-2b", name: "Placeholder place B", lng: -79.4455, lat: 43.6905,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "blocks-2c", name: "Placeholder place C", lng: -79.4370, lat: 43.6890,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "blocks-stop-3",
        title: "Placeholder stop three",
        text: `${P} text for the third stop goes here.`,
        pips: [
          { id: "blocks-3a", name: "Placeholder place D", lng: -79.4610, lat: 43.6935,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "blocks-3b", name: "Placeholder place E", lng: -79.4680, lat: 43.6905,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
    ],
  },

  {
    id: "history",
    title: "History",
    palette: "history",
    personality: "history",
    intro: `${P} a sentence introducing the History narrative goes here.`,
    stops: [
      {
        id: "era-1",
        title: "Placeholder era one",
        years: "Placeholder years",
        text: `${P} what this era was about goes here.`,
        pips: [
          { id: "hist-1a", name: "Placeholder place F", year: 1910, lng: -79.4380, lat: 43.6960,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "hist-1b", name: "Placeholder place G", year: 1925, lng: -79.4430, lat: 43.6940,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "era-2",
        title: "Placeholder era two",
        years: "Placeholder years",
        text: `${P} what this era was about goes here.`,
        pips: [
          { id: "hist-2a", name: "Placeholder place H", year: 1955, lng: -79.4500, lat: 43.6950,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "hist-2b", name: "Placeholder place I", year: 1948, lng: -79.4545, lat: 43.6925,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "hist-2c", name: "Placeholder place J", year: 1962, lng: -79.4470, lat: 43.6915,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "era-3",
        title: "Placeholder era three",
        years: "Placeholder years",
        text: `${P} what this era was about goes here.`,
        pips: [
          { id: "hist-3a", name: "Placeholder place K", year: 1985, lng: -79.4600, lat: 43.6945,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "hist-3b", name: "Placeholder place L", year: 1978, lng: -79.4640, lat: 43.6915,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "era-4",
        title: "Placeholder era four",
        years: "Placeholder years",
        text: `${P} what this era was about goes here.`,
        pips: [
          { id: "hist-4a", name: "Placeholder place M", year: 2015, lng: -79.4395, lat: 43.6975,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "hist-4b", name: "Placeholder place N", year: 2005, lng: -79.4510, lat: 43.6960,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
    ],
  },

  {
    id: "community",
    title: "Community Spaces",
    palette: "community",
    personality: "steps",
    intro: `${P} a sentence introducing the Community Spaces narrative goes here.`,
    stops: [
      {
        id: "community-stop-1",
        title: "Placeholder stop one",
        text: `${P} text for this stop goes here.`,
        pips: [
          { id: "comm-1a", name: "Placeholder space A", lng: -79.4415, lat: 43.6880,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "comm-1b", name: "Placeholder space B", lng: -79.4350, lat: 43.6860,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "comm-1c", name: "Placeholder space C", lng: -79.4460, lat: 43.6850,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "community-stop-2",
        title: "Placeholder stop two",
        text: `${P} text for this stop goes here.`,
        pips: [
          { id: "comm-2a", name: "Placeholder space D", lng: -79.4570, lat: 43.6870,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "comm-2b", name: "Placeholder space E", lng: -79.4620, lat: 43.6840,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
    ],
  },

  {
    id: "barriers",
    title: "Barriers and challenges",
    palette: "barriers",
    personality: "steps",
    intro: `${P} a sentence introducing the Barriers and challenges narrative goes here.`,
    stops: [
      {
        id: "barriers-stop-1",
        title: "Placeholder stop one",
        text: `${P} text for this stop goes here.`,
        pips: [
          { id: "barr-1a", name: "Placeholder site A", lng: -79.4385, lat: 43.6965,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "barr-1b", name: "Placeholder site B", lng: -79.4445, lat: 43.6955,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
      {
        id: "barriers-stop-2",
        title: "Placeholder stop two",
        text: `${P} text for this stop goes here.`,
        pips: [
          { id: "barr-2a", name: "Placeholder site C", lng: -79.4530, lat: 43.6900,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "barr-2b", name: "Placeholder site D", lng: -79.4590, lat: 43.6960,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
          { id: "barr-2c", name: "Placeholder site E", lng: -79.4660, lat: 43.6880,
            summary: `${P} one line.`, description: [`${P} description goes here.`], facts: [`${P} factoid.`] },
        ],
      },
    ],
  },
];
