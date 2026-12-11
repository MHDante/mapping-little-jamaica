// Narratives, their stops, and the pips (places) in each stop.
//
// Edit this file by hand. It is plain JavaScript data: keep the commas and
// quotes.
//
// Where the words come from: Marcus Pereira's Little Jamaica Walking Tour
// script and his Little Jamaica Resistance Archive (Marcus is the founder of
// Reclaim Rebuild Eg West). Keep to what those sources say.
//
// The tour runs through NARRATIVES in the order listed here. Base mode lists
// every pip from every narrative.
//
// PLACES and pips
//   A real place (a building, a corner) is defined once in PLACES below, with
//   its name and position. A pip says which place it is with ...at("key"),
//   which fills in `place`, `name`, `lng` and `lat`. The same place can be a
//   pip in several narratives (or eras): give each pip its own `id` (ids must
//   be unique across the whole file) and its own words for that narrative.
//   Write a `name` after ...at("key") to show a different name for that pip.
//   On the base-mode map a place is drawn once, however many pips it has.
//   Positions come from Google's map data (`places find`), not from memory.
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
//   view         camera for this stop:
//                { lng, lat, heading, pitch, range }  (degrees, degrees, metres)
//                Without it the camera frames the stop's pips.
//   pips         the places in this stop
//   events       optional: dated entries that have no place on the map (the
//                source names no place, or a place outside the boundary).
//                Listed under the stop's places, each one folded open on
//                click. Fields: year, yearLabel (optional), title, text,
//                links.
//
// Pip fields
//   id           unique, no spaces
//   ...at("key") the place: fills in place, name, lng, lat (see PLACES)
//   name         shown in lists and on the map (optional after ...at)
//   year         History only: a number, used to order pips in time
//   yearLabel    optional: shown instead of `year` (e.g. "Late 1960s");
//                `year` still sets the order
//   summary      one line under the name (keep it short)
//   description  one string per paragraph
//   facts        short factoids, one string each
//   links        pictures and sources, each { label, url }. They open on the
//                source's own site in a new tab; nothing is embedded here.
//   street       optional: where to stand for "View from the street":
//                { lng, lat, heading }. Without it, the nearest Street View
//                panorama is used, facing the pip.

// ---- Places -----------------------------------------------------------------

export const PLACES = {
  cedarvale:   { name: "Cedarvale station (formerly Eglinton West)", lng: -79.4361468, lat: 43.6993703 },
  marlee:      { name: "Eglinton Avenue at Marlee", lng: -79.4393876, lat: 43.6980586 },
  coffeeTime:  { name: "Coffee Time", lng: -79.4391779, lat: 43.6978572 },          // 1471 Eglinton Ave W
  raps:        { name: "Raps", lng: -79.4411006, lat: 43.6974396 },                  // 1541 Eglinton Ave W
  trejah:      { name: "Trejah Isle Records", lng: -79.44126, lat: 43.6977425 },     // 1514 Eglinton Ave W
  monicas:     { name: "Monica's Beauty Supply", lng: -79.4415257, lat: 43.6974385 }, // 1553 Eglinton Ave W
  reggaeLane:  { name: "Reggae Lane", lng: -79.4416653, lat: 43.6971259 },
  marlington:  { name: "Marlington Apartments", lng: -79.4419626, lat: 43.6976851 }, // 1550 Eglinton Ave W
  barbers:     { name: "Barbers of Eglinton", lng: -79.4422168, lat: 43.6972769 },   // 1565 Eglinton Ave W
  randys:      { name: "Randy's Patties", lng: -79.4423834, lat: 43.6971765 },       // 1569 Eglinton Ave W
  jamall:      { name: "Jamall Caribbean Custom Tailors", lng: -79.4425356, lat: 43.697075 }, // 611 Oakwood Ave
  oakwood:     { name: "Oakwood station", lng: -79.4428527, lat: 43.6975364 },
  timesRoad:   { name: "Nathan Redmon's home, Eglinton and Times Road", lng: -79.4443573, lat: 43.6969644 },
  glenholme:   { name: "Eglinton and Glenholme", lng: -79.4452901, lat: 43.6967661 },
  studioM:     { name: "Studio M", lng: -79.4452264, lat: 43.6970165 },              // 1672 Eglinton Ave W
  library:     { name: "Maria A. Shchuka Library", lng: -79.4472803, lat: 43.6960808 }, // 1745 Eglinton Ave W
  wisdom:      { name: "Jimmy Wisdom mural", lng: -79.44776, lat: 43.6965138 },       // 1744 Eglinton Ave W
  nia:         { name: "Nia Centre for the Arts", lng: -79.4408584, lat: 43.691966 }, // 524 Oakwood Ave
  keele:       { name: "Eglinton and Keele", lng: -79.4738827, lat: 43.6904289 },
  // The stretch of Eglinton between Marlee and Oakwood (half way between the two corners).
  marleeOakwood: { name: "Eglinton between Marlee and Oakwood", lng: -79.4410839, lat: 43.6976823 },
};

const at = (key) => ({ place: key, ...PLACES[key] });
const link = (label, url) => ({ label, url });

// ---- Links shared by several pips ------------------------------------------

const LINKS = {
  cedarvale1915: link("Where Cedarvale station is today (1915)", "https://www.heritagetoronto.org/wp-content/uploads/s0008_fl0227_it0016-scaled-edited.jpg"),
  domestic: [
    link("Tea party at the Don Avalon Centre celebrating one year in Canada for a group of domestic workers (1959)", "https://www.heritagetoronto.org/wp-content/uploads/ImmigrantWorkers.jpeg"),
    link("Jean Augustine (1975)", "https://ctasc.blog.yorku.ca/2012/02/13/bhm2012_jeanaugustine/"),
    link("Excerpt from The Globe and Mail (1956)", "https://imgur.com/a/SHxfO5W"),
  ],
  trejah: [
    link("King Culture Record Shop (1980s)", "https://www.heritagetoronto.org/wp-content/uploads/image-1200x777.jpg"),
    link("Supercat in the studio (1983)", "https://live.staticflickr.com/4379/37139896762_58e53ef54b_c.jpg"),
    link("Sister Nancy in the studio (1983)", "https://live.staticflickr.com/4341/36474871434_be5b9ab763_c.jpg"),
    link("Stranger Cole in the store (1983)", "https://live.staticflickr.com/4403/37138760642_c768633edd_c.jpg"),
    link("Stamma Ranks in the store (1983)", "https://live.staticflickr.com/4386/36487051384_8e905b0025_c.jpg"),
    link("Noel Ellis in the store (1983)", "https://live.staticflickr.com/4399/37324713075_1fa1884672_c.jpg"),
    link("Noel Ellis and Pete Weston (1983)", "https://live.staticflickr.com/4438/37324713005_4e5148c2e5_c.jpg"),
    link("Noel Ellis and friend (1983)", "https://live.staticflickr.com/4384/37324712975_75193dac9f_c.jpg"),
    link("Leroy Brown (1983)", "https://live.staticflickr.com/4346/37150461102_0b9f6f5025_c.jpg"),
    link("Screecha Nice (1983)", "https://live.staticflickr.com/4407/37314595655_1da01b314b_c.jpg"),
    link("Reuben Ranks (1983)", "https://live.staticflickr.com/4335/37138760922_0db7b84ff2_c.jpg"),
  ],
  storefronts: [
    link("Obstructed storefronts (2019), Heritage Toronto", "https://www.heritagetoronto.org/wp-content/uploads/IMG_0180_NONCROP_VERTICAL-1800x1350.jpg"),
    link("Obstructed storefronts (2019), CBC", "https://i.cbc.ca/ais/1.5484646,1724191968000/full/max/0/default.jpg?im=Crop%2Crect%3D%280%2C401%2C4032%2C2268%29%3B"),
    link("Obstructed storefronts (2019), Global News", "https://i1.wp.com/media.globalnews.ca/videostatic/news/6iwxzlmevx-bq2qzy2znp/ONLINE_LITTLE_JAMAICA_PT_2_KAYLA_PKG_STILL.jpg?w=1040&quality=70&strip=all"),
    link("Obstructed storefronts (2020), Toronto Star", "https://bloximages.chicago2.vip.townnews.com/thestar.com/content/tncms/assets/v3/editorial/a/74/a746a3d7-e8ae-58a1-8458-4e26f0cdcca4/63e6a0e118a54.image.jpg?resize=750%2C500"),
    link("Obstructed storefronts (2020), Toronto Life", "https://torontolife.mblycdn.com/tl/resized/2026/01/1200x630/Carlos-OsorioToronto-Star-via-Getty-Images.jpg"),
  ],
  redmon: [
    link("Nathan Redmon (1944)", "https://imgur.com/6WLdkye"),
    link("Nathan Redmon and his wife Bernice (1980)", "https://imgur.com/a/Xd4U1sc"),
    link("Redmon Haulage, the first Black business in Little Jamaica", "https://images.squarespace-cdn.com/content/v1/584c0f01d2b8579f007d0ff0/499c42c8-78a4-4252-8558-7c6a969cb9e7/122+Belgravia+Ave+w+Nathan+Redmon+Sr.+1937.jpg?format=2500w"),
  ],
  badc: [
    link("Lester Donaldson", "https://falconers.ca/wp-content/uploads/2016/06/Lester-Donaldson.jpg"),
    link("Family of Lester Donaldson (Getty Images)", "https://media.gettyimages.com/id/502318829/photo/canada-lester-donaldson-wife-myrtle.jpg?s=612x612&w=gi&k=20&c=YtxmQYio9P-oP9HRGjXbxyW4kEZepwQgDF6qZ81jUl8="),
    link("Lester Donaldson protest (1988)", "https://media.gettyimages.com/id/499298885/photo/the-metro-police-shooting-of-lester-donaldson-sparked-a-1988-protest-in-toronto.jpg?s=612x612&w=gi&k=20&c=U92TNJpzKcnMLFq7pIgP-ZVx_hv748rIzdunxYwAxjA="),
    link("Yonge Street Riot (1992), Toronto Star", "https://bloximages.chicago2.vip.townnews.com/thestar.com/content/tncms/assets/v3/editorial/4/56/45619081-89da-5b43-bb84-5466b8515cd6/63e82f052eb3e.image.jpg?resize=614%2C500"),
    link("Dudley Laws of the Black Action Defence Committee", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRh3fAH5pHV6axXdmsRS3HOl5Yal5Ja7DV_qw&s"),
    link("Charles Roach of the BADC", "https://www.bftv-docs.com/uploads/8/6/0/4/86045764/copy-of-headshot1983_orig.jpg"),
    link("Yonge Street Riot (1992), NOW Toronto", "https://img.nowtoronto.com/spio/ret_img,q_cdnize,to_webp,s_webp/nowtoronto.com/wp-content/uploads/2020/05/NOWarchives-May14_1992-2-DudleyLaws.jpg"),
  ],
  randys: [link("Randy's (photos)", "https://imgur.com/a/wRNRYss")],
  reggaeLane: [
    link("Source: STEPS Public Art, Reggae Lane", "https://stepspublicart.org/project/toronto-public-art-mural-reggae-lane-adrian-hayles/"),
    link("Picture: the Reggae Lane mural (Mural Routes)", "https://muralroutes.ca/wp-content/uploads/2017/03/IMG_20150819_172632-900x450.jpg"),
  ],
  farmersMarket: [
    link("Source: Global News", "https://globalnews.ca/news/8964041/afro-caribbean-farmers-market-little-jamaica-eglinton/"),
    link("Picture: the market launch (imgur)", "https://i.imgur.com/uOJcSiO.jpeg"),
  ],
  bana: [
    link("Picture: Bana on the Block (imgur)", "https://i.imgur.com/NcQEh8a.jpeg"),
    link("Picture: Bana on the Block (imgur)", "https://i.imgur.com/XWFM4BD.png"),
  ],
  bana2: [
    link("Source: Instagram", "https://www.instagram.com/p/CS2p6DugOXj/?hl=en"),
    link("Picture: Bana on the Block Part 2 (imgur)", "https://i.imgur.com/9MM5oBo.jpeg"),
  ],
  zines: [
    link("Source: the Little Jamaica Heritage Zine Project", "https://www.reclaimrebuildegwest.com/little-jamaica-heritage-zine-project"),
    link("Picture: the zine showcase (imgur)", "https://i.imgur.com/CREkfRO.jpeg"),
  ],
  nia: [
    link("Source: Instagram", "https://www.instagram.com/p/C5YgvrhOott/"),
    link("Picture: the screening (imgur)", "https://i.imgur.com/HtnVV5u.jpeg"),
  ],
  landTrust: [
    link("Source: Instagram", "https://www.instagram.com/p/C6JejdmgCOt/?img_index=1"),
    link("Picture: the land trust launch (imgur)", "https://i.imgur.com/zYSP3Ub.jpeg"),
  ],
  tunnelling: [
    link("Source: CBC News", "https://www.cbc.ca/news/canada/toronto/machines-begin-tunnelling-for-eglinton-crosstown-lrt-1.1368317"),
    link("Picture: LRT construction (CBC)", "https://i.cbc.ca/1.1597100.1379059918!/httpImage/image.jpg_gen/derivatives/16x9_1180/hi-eglinton-lrt-constructio.jpg?im=Resize%3D780"),
  ],
};

// ---- Words shared by several pips --------------------------------------------

const TEXT = {
  origins: [
    "There are two sources for the origins of the name Eglinton. One early Toronto historian suggests that it originates from Eglinton Castle in Scotland. Another story is that it was named by tavern keeper John Montgomery, who settled in the area in 1830 and named the village after the Earl of Eglinton, with whom he believed he had a family connection.",
    "Eglinton Avenue was initially constructed east of Yonge, but the road was progressively extended westward over the years. Housing communities and businesses emerged along Eglinton and off the side streets as well. Several apartment buildings were built in the area to accommodate the working class, but those who could afford it were encouraged to buy plots of land in the developing area or purchase already-built single family homes.",
  ],
  farmland: "The area where Eglinton West is situated today was largely farmland, with a few farmhouses and several ravines, until the early 1930s, when several lots were sold and developed, particularly in the Cedarvale and Oakwood areas.",
  domesticScheme: [
    "This is one of the historic buildings that housed many of the first Caribbean women who arrived in Canada through the West Indian Domestic Scheme.",
    "In the 1950s the Canadian workforce was changing as women began entering new industries, leaving many positions traditionally held by women unfilled. Domestic work faced a labour shortage, prompting Canada to explore other ways to fill these roles. The West Indian Domestic Scheme was introduced in 1955 as a targeted immigration program to bring Caribbean women to Canada to work as domestic servants. To qualify, women needed to be unmarried, aged between 18 and 35, and have at least an 8th grade education.",
    "At the time this program was the best opportunity for Caribbean women to get permanent residency in Canada: after one year of work they were granted landed immigrant status, and after five years of living in Canada they were eligible for Canadian citizenship and could bring over their partner from the Caribbean.",
  ],
  domesticConditions: "While on paper this seemed like a wonderful initiative by the Liberal government, the program had several issues. Many women were sold a false dream, as they were confined to domestic work, which severely limited their career options. These women, who made on average $35 a month, were also banned from changing jobs without the approval of the Department of Labour. Many faced severe discrimination, racism, exploitation and harsh working conditions.",
  domesticLegacy: [
    "Despite these challenges, the resilience of these women laid the foundation for the future waves of Black Caribbean migration to Canada, and ultimately the establishment of the neighbourhood we know today.",
    "One of the most notable women to come through this program is the Honourable Jean Augustine, who came from Grenada in 1955. She worked as a nanny down the road in Forest Hill until 1960, later attended teachers' college at U of T, and rose through the ranks of public service to become the first Black woman elected to the House of Commons. She also authored the bill to officially recognize February as Black History Month in Canada.",
  ],
  reggaeScene: [
    "In the early 1960s, Jamaican musicians were being “drafted” to Canada to perform at Jamaican nightclubs in Toronto. Karl Mullings, a well-known and respected talent scout in both Canada and Jamaica, was a huge part of this process: he and others travelled to Jamaica to recruit musicians to play at the various Jamaican clubs in Toronto. These music pioneers paved the way for the surge in Jamaican Canadian music in the following decades, and for reggae in Canada in general.",
    "Caribbean residents transformed Eglinton Avenue into a home away from home, as the neighbourhood became a reflection of the culture in the islands, with reggae parties running through the late hours of the night. By the late 1970s Little Jamaica had turned into the country's reggae hotspot, just as the genre was entering its prime. The neighbourhood attracted some of reggae's most iconic artists, including Bob Marley, Peter Tosh, Gregory Isaacs, Barrington Levy and Beres Hammond, who recorded, performed and socialized in the area, including at this record shop.",
  ],
  trejah: [
    "Before it was Trejah Isle Records, this was King Culture Record Shop, one of the most influential reggae record stores and studios outside of the Caribbean. In 1980 the Queen of Canadian Reggae music, Nana McLean, bought the studio and renamed it Trejah Isle, after Treasure Isle Records, the record label in Jamaica. Since then it has remained an integral part of the neighbourhood, and kept reggae music alive in the area.",
    "This cultural energy fostered a thriving local reggae scene, with artists like Nana McLean, Pluggy Satchmo and Jay Douglas emerging from the community. They are all celebrated today in the Reggae Lane mural, at the heart of Little Jamaica.",
  ],
  lrt: [
    "The Metrolinx LRT is widely cited as a major catalyst for gentrification in the neighbourhood: you can't go too long in Little Jamaica without someone bringing up the mess that is the Metrolinx LRT. Metrolinx, founded in 2006, is a transportation agency that manages public transportation projects in Ontario.",
    "The Crosstown LRT is a light rail transit line of 25 stations and stops along Eglinton Avenue from Kennedy Road to Mount Dennis, with a stretch of underground stations that rip right through the heart of Little Jamaica. The project was announced in 2007 with an expected opening in 2018. Marcus Pereira was 7 years old at the time and thought he would be able to take the LRT to university; he finished his undergrad and his master's, and was in the first year of his PhD when it finally opened in February 2026.",
    "The $13 billion project ripped through the neighbourhood for over a decade and caused deep disruption along Eglinton. Construction waste and hoarding had businesses completely blocked off, making the area extremely difficult to reach, walk through or commute in.",
  ],
  lrtCompensation: [
    "Business owners, residents, community members and local politicians have all called for some form of compensation from Metrolinx and other stakeholders for the mismanagement of the project, but none has been offered, except a $3,000 payout offered by Metrolinx in 2021, which comes to approximately $300 per year for each business. To date, the only recognition of the neighbourhood from Metrolinx has been a proposal for a “Remembering Little Jamaica” mural, which in Marcus's view is disrespectful, because Little Jamaica is still here today, thriving.",
    "The hardships this project brought to the neighbourhood have outweighed the benefits of better transit, as many of the residents who were promised better transit were pushed out and priced out of the neighbourhood before getting the chance to ride it.",
    "The community response has been strong: numerous protests calling for compensation for businesses and residents, mutual aid efforts, including Reclaim Rebuild Eg West's GoFundMe campaigns, which have raised over $50,000 in grants for Black businesses and residents, and the launch of dozens of community organizations dedicated to fighting for this historic neighbourhood.",
  ],
  lrtFacts: [
    "Over nearly two decades of construction, Little Jamaica has seen a 13% reduction in its Black population.",
    "Housing prices have gone up 75%.",
    "Over 140 Black-owned businesses have shut down between Marlee and Keele.",
  ],
  redmon: [
    "Nathan Redmon was one of the earliest Black entrepreneurs in Toronto and an important, though often overlooked, figure in the history that preceded the emergence of Little Jamaica. Arriving in Toronto from Chicago in 1913, Redmon first worked as a railroad porter before buying two lots on Belgravia Avenue, just north of present-day Eglinton Avenue West. After saving his money for 5 years, he designed and built his family home here at Eglinton and Times Road, and established Toronto's first Black-owned truck haulage business, the first Black business in Little Jamaica, using a growing fleet of trucks to transport bricks, lumber and construction materials for major building projects across the rapidly expanding city.",
    "His company not only demonstrated Black entrepreneurial success during a period of widespread racial discrimination but also helped physically build Toronto's postwar landscape. Redmon's success established an early Black presence in the Eglinton West area decades before it became known as Little Jamaica, laying an important foundation for the neighbourhood's later development as a centre of Black business, community and cultural life.",
    "His legacy also extended through his family: he was the father-in-law of Herb Carnegie, one of Canada's greatest Black hockey players. Today Redmon is increasingly recognized as a pioneering figure whose achievements challenged racial barriers while contributing to the economic and social history of Toronto.",
  ],
  wisdom: [
    "Jimmy Wisdom was one of the most influential community leaders and entrepreneurs in Little Jamaica, whose barbershop became a cultural institution that extended far beyond its role as a business. Born in Jamaica, Wisdom immigrated to Toronto in the late 1960s after establishing himself as a musician, having performed with artists such as Fats Domino. Shortly after arriving in Canada he opened Wisdom's Barbershop on Eglinton Avenue West, which he and his wife, Merva, operated for more than fifty years.",
    "The shop quickly became one of Little Jamaica's most important gathering places, an informal community centre where newcomers sought advice, musicians rehearsed in the basement, local residents exchanged news, and generations of customers came not only for haircuts but also for mentorship and support. Wisdom became known as the “father” of Little Jamaica because of his commitment to helping Caribbean immigrants navigate life in Toronto, offering guidance with employment, housing and settlement while fostering a strong sense of belonging within the neighbourhood.",
    "Following his death in 2019, his contributions were recognized by the City of Toronto through the naming of Jimmy Wisdom Way and the commissioning of the Jimmy Wisdom mural, so that his legacy as a pioneering entrepreneur, cultural leader and community builder remains permanently embedded in the history of Little Jamaica. He was truly a local legend.",
  ],
  badc: [
    "Little Jamaica has a long history of Black-led resistance, dating back to the 1980s with the Black Action Defence Committee. Founded by Dudley Laws, Charlie Roach, Sherona Hall and Lennox Farrel, the BADC was formed in response to the increasing wave of police violence against Black people. Its mandate was to hold the Toronto police accountable for their racist violent actions. Racial tensions were high in Toronto's Black communities after a series of police shootings of Black men during the 1970s and 1980s.",
    "On this street, Lester Donaldson, a Jamaican man, was shot and killed by Toronto police in 1988. Police claimed they were responding to a hostage situation, yet when they arrived Lester Donaldson was alone in his bed, and he was shot at point-blank range. The officer was charged with manslaughter and later acquitted.",
    "Later that year, in December 1988, 17-year-old Michael Wade Lawson was shot and killed by police officers while driving home from work. The police claimed the car was stolen, but it was proven not to be. The officers were later acquitted of all charges.",
    "In 1992, after the acquittal of the police officers who beat Rodney King in Los Angeles, the BADC organized a protest in solidarity. Just two days before the protest, a Black man in the neighbourhood named Raymond Lawrence was shot and killed, the 14th Black man killed by the police in the past five years. What began as a peaceful rally turned into the Yonge Street Riot of 1992, one of the biggest protests Toronto has ever seen. The uprising drew attention to police brutality, racism, discrimination and a school system that left out Black voices.",
    "The BADC and other human rights groups pressured the government to act, leading to the creation of the SIU, which put an end to police investigating police, and Premier Bob Rae ordered an investigation into systemic anti-Black racism and systemic discrimination in the police force.",
  ],
  jamall: [
    "Jamall Caribbean Custom Tailors is one of Little Jamaica's longest-standing Black-owned businesses and a testament to the neighbourhood's rich entrepreneurial tradition. Founded by Vernal Small, the shop has been a fixture at the corner of Eglinton Avenue West and Oakwood Avenue for more than four decades. A master tailor with over fifty years of experience, Small has earned a reputation throughout Little Jamaica for his expertly crafted custom suits, tuxedos and alterations, serving generations of loyal customers alongside new clients who continue to seek out his craftsmanship.",
    "Operating during the height of Little Jamaica's music scene, the shop welcomed prominent reggae artists including Barrington Levy and Sister Nancy, reflecting its close ties to the neighbourhood's cultural life.",
  ],
  jamallLrt: "Despite the economic challenges brought on by the prolonged construction of the Eglinton Crosstown LRT, the business has remained open, standing as a powerful symbol of Black entrepreneurship, resilience and the enduring cultural legacy of Little Jamaica.",
  randys: "Randy Fung, Raymond Fung and Donald Lee-Sue, Chinese Jamaican immigrants to Canada, founded Randy's here in 1979. It became one of the best-known patty shops in the city, and a destination for residents and visitors. When it opened in the late 1970s, a few Jamaican bakeries also served patties, but Randy's Take-Out was unique for its patty flavour, based on an authentic recipe sourced from Jamaica.",
  pattyWar: "Like many Caribbean restaurants, Randy's was caught up in the Beef Patty War of 1985, when the Canadian government tried to stop Jamaican restaurants from using the name “beef patty”, as the meat in the patty did not meet the standards of what Canadians typically called a beef patty (a hamburger). After thousands of dollars in fines were handed out, the situation caught the attention of Jamaican and Canadian press and politicians. Lawsuits were threatened, and a Patty Summit was convened. The government eventually agreed that “beef patty” could continue to be used, as long as it was not the sole description of the product.",
  barbers: [
    "The More Than a Haircut program was established in 2006 as a partnership between the Macaulay Child Development Centre and community leaders, to foster social connection, information sharing and political education for Black fathers through a series of conversations in barbershops along Eglinton Avenue West and around the city. The program operates from several barbershops along Eglinton West.",
    "Barbershops are an important cultural space within the Black community and essential meeting places for Black men and fathers to socialize, exchange ideas and take part in the community.",
    "“Some of the greatest lessons I've learned in life came from these barbershops right here, and I'm forever thankful for the men in these shops.” (Marcus Pereira)",
  ],
  monicas: [
    "In the late 1960s, Monica Lewis and her husband George bought this building and began a lifetime of serving the Caribbean community in Toronto and most of Southern Ontario.",
    "By the 1980s Monica's had become a beauty and cosmetics salon and store that still sold the occasional record. It remained a hub for the community and drew women from all around Southern Ontario, as it was one of the few Black hair stores catering to the ever-growing Black population.",
    "Monica's has also been central to the establishment of the music industry in Little Jamaica, influencing both reggae and hip hop. For decades Monica and George Lewis operated a record store, George the Record Man, known for a large record collection that made it a destination for musicians and music lovers across the city.",
    "Canada's first hip hop song, “Ladies Delight” by Mr. Q, was recorded in this building. The record helped build the foundation for the Canadian hip hop scene, which later saw artists like Kardinal Offishall, Maestro Fresh Wes, Michie Mee and Drake (who went to school just down the road at Vaughan Road Academy).",
  ],
  monicasNow: "Monica's continues to serve as a foundational community hub in the neighbourhood, and houses the Little Jamaica Community Land Trust.",
  landTrust: "On Saturday, April 27, 2024, Black Urbanism Toronto launched the Little Jamaica Community Land Trust, a Black-led and Black-serving land trust designed to anchor Black businesses, residents and cultural heritage as the neighbourhood undergoes redevelopment and the transit project nears completion.",
  raps: [
    "Horace “RAP” Rose was a music producer who worked with notable reggae artists such as Dennis Brown and Gregory Isaacs. While on tour with Johnny Osbourne, he noticed that after late-night performances Caribbean musicians had nowhere to get Caribbean food, as most places closed early. Seeing this need, he opened Raps in 1982: a community favourite that sells smoked jerk chicken into the early hours of the morning.",
    "The Grammy Award-winning reggae group Black Uhuru released a song called “Youth of Eglington” in the 1980s. Lead vocalist Michael Rose says the song was inspired by a shooting that took place while he was eating at the restaurant. The song references gun violence on Eglinton West in the 1980s and was an appeal for youth to reject violence; it was also a response to gun violence in Brooklyn, Brixton and Kingston at that time.",
  ],
  reggaeLane: [
    "Reggae Lane was designated in 2015 to celebrate the musical legacy of Little Jamaica. The 1,200-square-foot mural was designed collaboratively by artist Adrian Hayles, who mentored local youth, in consultation with prominent reggae musicians and reggae music experts.",
    "The design celebrates Toronto's reggae traditions, depicting Little Jamaica resident artists, significant international reggae musicians who performed or recorded in the area, and figures and symbols in Rastafarian culture. From left to right it depicts Bob Marley, Haile Selassie, Pluggy Satchmo, Bernie Pitters, Leroy Sibbles, Lord Tanamo, Leroy Brown, Carol Brown, Otis Gayle, Joe Isaacs, Jay Douglas, Stranger Cole, Johnny Osbourne, the Lion of Judah, Jojo Bennett, Nana McLean and Jackie Mittoo. Many of them recorded and performed, or established music studios and record shops, in Little Jamaica.",
    "Also referenced is the Toronto radio station CFRB, the first mainstream station in Canada to play reggae music on a specialty program, in the 1970s, when it was one of the country's most popular stations.",
  ],
  farmersMarket: [
    "Throughout the summer months the Afro-Caribbean Farmers' Market takes over Reggae Lane, supporting Black business owners with vendors selling food, baked goods, produce from the Caribbean islands and African countries, and seasonal produce grown locally. The market began in 2017 near Jane Street and Wilson Avenue, and launched in Little Jamaica in 2021.",
    "The market works with local partners and artists to animate the weekly market and showcase performers and musicians from the neighbourhood. It is a focal point of the community, and plays a key role for residents and visitors to celebrate and connect with Afro-Caribbean diasporic cultures.",
  ],
  bana: "On August 29, 2020, the local youth group Reclaim Rebuild Eg West staged a protest that blocked Eglinton Avenue West between Marlee Avenue and Oakwood Avenue, opposing Metrolinx's mismanagement of the LRT construction and its effects on the Little Jamaica community. The demonstrators called for rental assistance and a temporary moratorium on evictions throughout the construction period, as well as the official rebranding of the neighbourhood from “International Market” to “Little Jamaica”. The protest ended in police harassment, intimidation and violence against protesters.",
  bana2: "On August 28, 2021, Reclaim Rebuild Eg West held the second edition of Bana on the Block, a protest and celebration of Little Jamaica's Black-owned businesses impacted by LRT construction and COVID-19.",
  zines: "In January 2025 Reclaim Rebuild Eg West hosted an event at Studio M in Little Jamaica to launch its Little Jamaica Heritage Zine Project. The zines were designed to help educate others about the cultural significance of Little Jamaica in Toronto, and the resistance efforts to preserve that culture. They cover Toronto Caribana, the Black Action Defence Committee, gentrification, Caribbean migration to Canada and the Metrolinx LRT, and are free to read online.",
  nia: "In April 2024 the Nia Centre hosted a screening of the documentary “Nothing for Us, Without Us”, produced by University of Toronto Cities. Through interviews, personal stories and expert insights, it explored the lasting impacts of anti-Black racism on urban development in Little Jamaica. The event included a panel of Little Jamaica leaders, hosted by Leighana Mais, a long-time organizer in the neighbourhood: a chance to hear their experiences, community efforts and visions for overcoming systemic barriers so that Black communities not only survive but thrive.",
  tunnelling: "In June 2013 tunnelling machines launched near Black Creek Drive, beginning the excavation of the 10-kilometre underground section, which caused significant traffic disruption on Eglinton Avenue. Traffic on Eglinton near Keele Street was reduced to one lane in each direction.",
  housing: "Little Jamaica's name came in the 1970s, as a substantial number of Caribbean migrants established themselves in Eglinton West. While no single reason can be identified, some local historians suggest it was because of its proximity to the homes where many Caribbean migrant women worked in domestic service. At the time, Black newcomers faced severe housing discrimination, with limited options for buying or renting property because of exclusionary practices in the real estate market. As more Caribbean families made Eglinton West their home, the neighbourhood became known as a welcoming space for Black immigrants who faced exclusion and barriers in other parts of the city.",
};

// ---- Archive entries with no place on the map --------------------------------
// From the Little Jamaica Resistance Archive (and, where marked, the walking
// tour). Each is { year, yearLabel?, title, text, links }.

const src = (url) => link("Source", url);
const pic = (url, label = "Picture") => link(label, url);

const EVENTS = {
  musiciansDrafted: { year: 1960, yearLabel: "Early 1960s", title: "Jamaican musicians come to Toronto",
    text: "Jamaican musicians were “drafted” to Canada to perform at Jamaican nightclubs in Toronto, with talent scouts such as Karl Mullings travelling to Jamaica to recruit them. They helped establish a Jamaican music scene in Toronto, which led more and more Jamaican musicians to migrate to the city.", links: [] },
  cfrb: { year: 1970, yearLabel: "1970s", title: "Reggae on CFRB",
    text: "The Toronto radio station CFRB became the first mainstream station in Canada to play reggae music on a specialty program. At the time it was one of the country's most popular radio stations.", links: [] },
  pattyWar: { year: 1985, title: "The Beef Patty War",
    text: "The Canadian government tried to stop Jamaican restaurants from using the name “beef patty”. After thousands of dollars in fines, press attention, threatened lawsuits and a Patty Summit, the government agreed that “beef patty” could be used as long as it was not the sole description of the product.", links: [] },
  lawson: { year: 1988, title: "Michael Wade Lawson",
    text: "In December 1988, 17-year-old Michael Wade Lawson was shot and killed by police officers while driving home from work. The police claimed the car was stolen, but it was proven not to be. The officers were later acquitted of all charges.", links: [] },
  yonge1992: { year: 1992, title: "The Yonge Street Riot",
    text: "After the acquittal of the police officers who beat Rodney King in Los Angeles, the Black Action Defence Committee organized a solidarity protest. Two days before it, Raymond Lawrence, a Black man in the neighbourhood, was shot and killed by police. The rally turned into the Yonge Street Riot of 1992. Pressure from the BADC and other groups led to the creation of the SIU, and Premier Bob Rae ordered an investigation into systemic anti-Black racism in the police force.",
    links: [LINKS.badc[3], LINKS.badc[6]] },
  metrolinxFounded: { year: 2006, title: "Metrolinx is founded",
    text: "Metrolinx, a transportation agency that manages public transportation projects in Ontario, is founded.", links: [] },
  lrtAnnounced2007: { year: 2007, title: "The Crosstown LRT is announced",
    text: "The Eglinton Crosstown LRT is announced, with an expected opening date of 2018.", links: [] },
  lrt2009: { year: 2009, title: "Metrolinx LRT project announced",
    text: "The Liberal government under Premier Dalton McGuinty agreed to fund Transit City through Metrolinx, allocating $8.4 billion to launch the Eglinton Crosstown project, with an ambitious expected opening date of 2019.", links: [] },
  lrt2011: { year: 2011, title: "LRT construction begins",
    text: "Construction of the LRT officially began in November 2011, when Mayor Rob Ford and Premier McGuinty broke ground at Keelesdale Park (just west of the area on this map).", links: [] },
  struggling2015: { year: 2015, title: "Eglinton business owners struggling because of LRT construction",
    text: "By April 2015 business owners along Eglinton Avenue West were under significant financial strain, some reporting sales down by as much as 35 percent. Heavy traffic, fewer parking spaces, fewer pedestrians and dusty sidewalks deterred customers and disrupted daily operations.",
    links: [src("https://www.cbc.ca/news/canada/toronto/lrt-business-eglinton-toronto-transit-metrolinx-1.4258195"), pic("https://i.cbc.ca/1.4258219.1503444371!/fileImage/httpImage/image.JPG_gen/derivatives/original_1180/side-walk-construction.JPG?im=Resize%3D1180", "Picture: construction on the sidewalk (CBC)")] },
  delay2016: { year: 2016, title: "Metrolinx announces the LRT will be delayed beyond 2019",
    text: "In 2016 Metrolinx formally announced that the project's completion date would be delayed beyond the original 2019 target.",
    links: [src("https://www.cbc.ca/news/canada/toronto/lrt-business-eglinton-toronto-transit-metrolinx-1.4258195")] },
  closures2017: { year: 2017, title: "The BIA estimates 50 businesses have closed",
    text: "Nick Alampi, the chair of the York-Eglinton Business Improvement Area, said that of the 200 or so businesses registered with the BIA, about 50 had closed.",
    links: [src("https://www.cbc.ca/news/canada/toronto/lrt-business-eglinton-toronto-transit-metrolinx-1.4258195"), pic("https://i.cbc.ca/1.4258207.1503442775!/fileImage/httpImage/image.JPG_gen/derivatives/16x9_1180/eglinton-and-oakwood.JPG?im=Resize%3D780", "Picture: Eglinton and Oakwood (CBC)")] },
  delay2019: { year: 2019, title: "LRT delayed until 2022",
    text: "Crosslinx informed Metrolinx that it expected the line not to be completed before May 6, 2022, and that construction costs would total $12.58 billion, $330 million more than previous estimates.",
    links: [src("https://www.thestar.com/news/gta/eglinton-crosstown-lrt-could-be-330-million-over-budget-and-open-seven-months-late-internal/article_7c4d1573-a955-5c75-929d-cc608e6ee9ff.html")] },
  blackFuturesKickoff: { year: 2020, title: "Black Futures on Eg West community vision kick-off",
    text: "An event to learn about the Black Futures on Eg West project, share, and take part in a workshop to inform how Black cultures are supported in Little Jamaica.",
    links: [src("https://www.instagram.com/p/B7TvuG2lIGy/"), pic("https://i.imgur.com/5Cdnepp.png")] },
  butoConsultations: { year: 2020, title: "Black resident and business consultations",
    text: "From February 10 to 12, 2020, Black Urbanism TO hosted a two-part consultation series, A Black Business Conversation: On Planning for the Future of Black Businesses and Residents on Eglinton Ave West, in response to the rapid gentrification caused by the Metrolinx construction, to give the community a space to organize strategically. The community land trust model was discussed as a solution to displacement, facilitated by the Parkdale Neighbourhood Land Trust. BUTO partnered with the BBPA, the Confronting Anti-Black Racism Unit and Open Architecture Toronto for the series.",
    links: [pic("https://i.imgur.com/lRBCm7h.png")] },
  province3m: { year: 2020, title: "Ontario pledges $3M for businesses affected by LRT construction",
    text: "By 2020 the COVID-19 pandemic made the delays worse. On March 9, 2020, Ontario Transportation Minister Caroline Mulroney pledged $3 million to support local businesses struggling with Crosstown construction. With thousands of businesses affected, this funding was little more than a symbolic gesture, far from enough for the financial strain and long-term disruption these merchants faced.",
    links: [src("https://www.cbc.ca/news/canada/toronto/ontario-transportation-minister-funding-support-eglinton-businesses-lrt-construction-1.5491908"), pic("https://i.imgur.com/uln8Nov.png")] },
  businessGrant: { year: 2020, title: "Little Jamaica Black Business Grant launch",
    text: "On June 20, 2020, Reclaim Rebuild Eg West launched its first initiative, the Black Business Grant program, raising $45,103 for local Black-owned businesses: financial relief, operating costs, and help for businesses struggling under gentrification and prolonged LRT construction.",
    links: [src("https://www.gofundme.com/f/black-business-grant-fund-for-toronto039s-west-end"), pic("https://i.imgur.com/mnB57rb.png")] },
  butoReport: { year: 2020, title: "BUTO releases its report, A Black Business Conversation",
    text: "Black Urbanism Toronto released A Black Business Conversation: On Planning For the Future of Black Businesses and Residents on Eglinton Ave West. The report set out the history of Little Jamaica and the challenges facing the community, with recommendations to the City of Toronto, Metrolinx, local business improvement associations and other partners to support Black businesses and residents.",
    links: [src("https://www.butotest.com/wp-content/uploads/2024/02/BUSINESS-CONVERSATIONS-REPORT-2020-09-23.pdf"), pic("https://i.imgur.com/EzR9w5V.png")] },
  infographic2020: { year: 2020, title: "Little Jamaica digital infographic",
    text: "On August 9, 2020, Reclaim Rebuild Eg West released its “Toronto's Little Jamaica” digital infographic, on the history of the neighbourhood, its current challenges and ways to support it.",
    links: [src("https://www.instagram.com/p/CDsALbeAo0i/?hl=en&img_index=1"), pic("https://i.imgur.com/Ht34m3Y.png")] },
  toryStatement: { year: 2020, title: "Mayor John Tory's statement on Bana on the Block",
    text: "The day after the protest, Mayor John Tory said: “A peaceful protest trying to draw attention to the struggles of businesses in Little Jamaica on Eglinton West was overshadowed by someone choosing violence… Two people were arrested and that case is now before the courts. I have been working with the community and local businesses to try to bring new life to Little Jamaica after years of struggles with transit construction and now COVID-19.”",
    links: [src("https://torontosun.com/news/local-news/braun-making-sense-of-violence-that-sent-cops-to-hospital"), pic("https://i.imgur.com/dnVpPYx.jpeg")] },
  mm2436: { year: 2020, title: "City Council adopts motion MM24.36",
    text: "On September 30, 2020, City Council adopted MM24.36, Supporting Black-Owned and Operated Businesses and Preserving the Cultural Heritage of Eglinton Avenue West's “Little Jamaica”, moved by Councillor Josh Matlow and seconded by Councillor Michael Thompson.",
    links: [src("https://secure.toronto.ca/council/agenda-item.do?item=2020.MM24.36"), pic("https://i.imgur.com/Eb6txN8.png"), pic("https://i.imgur.com/sadZncg.png", "Picture 2")] },
  jillAndrew: { year: 2020, title: "MPP Jill Andrew files a motion to support businesses in Little Jamaica",
    text: "On December 14, 2020, NDP MPP Jill Andrew filed a motion to support businesses along Eglinton West hit by LRT construction and COVID-19. It called for the government and Metrolinx to provide up to $30,000 in compensation, transparent and timely communication between Metrolinx, the Ministry of Transportation and the Little Jamaica community, and commercial rent relief for the duration of the pandemic, with a moratorium on commercial evictions.",
    links: [src("https://www.toronto.com/news/mpp-jill-andrew-seeks-30-000-compensation-for-little-jamaica-businesses/article_302a2b7c-f030-5ca5-a313-56dd72801bfa.html"), pic("https://bloximages.newyork1.vip.townnews.com/toronto.com/content/tncms/assets/v3/editorial/7/ae/7aea9b84-9eba-5577-b541-78cb60aae6eb/63d84770569b3.image.jpg")] },
  tenantRelief: { year: 2021, title: "Eg West Tenant Relief Fund launch",
    text: "On January 6, 2021, Reclaim Rebuild Eg West launched the Eg West Tenant Relief Fund, offering Black and Indigenous residents of the neighbourhood up to $800 in rental assistance. It raised $15,355 and supported 18 residents with their rent.",
    links: [src("https://www.gofundme.com/f/eg-west-tennant-relief-fund"), pic("https://i.imgur.com/ZMsHZJy.png")] },
  blackFuturesReport: { year: 2021, title: "Black Futures on Eglinton report released",
    text: "CP Planning worked with local leaders on the Black Futures on Eglinton cultural mapping study, bringing together residents and allies to envision Black futures along Eglinton. Its cultural map highlights themes such as Stories of Arrival, Presence in Land and Space, and Community Leadership, with vision statements and recommendations for the City of Toronto, as a counter to conventional anti-Black practices in community planning.",
    links: [src("https://cpplanning.ca/bfoe"), pic("https://pbs.twimg.com/media/Ert3inVWMAMihmW.png")] },
  berg: { year: 2021, title: "BBPA launches the Black Business Emergency Relief Grant",
    text: "A $150,000 fund to provide financial relief to small Black businesses in Little Jamaica, awarding $3,000 to $10,000 to the businesses with the most pressing financial needs.",
    links: [src("https://bbpa.org/berg/"), pic("https://i.imgur.com/nhcldnS.jpeg")] },
  payout2021: { year: 2021, title: "A $3,000 payout from Metrolinx",
    text: "From the walking tour: the only compensation Metrolinx has offered is a $3,000 payout in 2021, approximately $300 per year for each business.", links: [] },
  cityDiscussion: { year: 2021, title: "City of Toronto virtual discussion about Little Jamaica",
    text: "The City of Toronto launched a virtual public consultation about the past, present and future of Little Jamaica, including how to sustain and celebrate the Caribbean culture along Eglinton West.",
    links: [src("https://www.instagram.com/p/CL-SjPQgCXH/?hl=en"), pic("https://i.imgur.com/7B0NIUZ.png")] },
  infographic2021: { year: 2021, title: "Metrolinx LRT and gentrification infographic",
    text: "On August 17, 2021, Reclaim Rebuild Eg West released its “Metrolinx & Gentrification in Little Jamaica” digital infographic, on the impacts of the LRT construction in the neighbourhood.",
    links: [src("https://www.instagram.com/p/CSsNrwqg5iY/?hl=en&img_index=1"), pic("https://i.imgur.com/pv6asuC.jpeg")] },
  bana2: { year: 2021, title: "Bana on the Block Part 2", text: TEXT.bana2, links: LINKS.bana2 },
  pathways: { year: 2021, title: "BUTO Pathways to Community Ownership launch",
    text: "Black Urbanism TO hosted a virtual public launch of the Pathways to Community Ownership project with Eglinton West residents and other community leaders.",
    links: [src("https://www.instagram.com/p/CVDrEtFApvH/?hl=en"), pic("https://i.imgur.com/0l5sI8C.jpeg")] },
  mentalHealth: { year: 2022, title: "Community discussion on the mental health impacts of gentrification",
    text: "For Black Mental Health Week, Reclaim Rebuild Eg West hosted a community discussion on the mental health impacts of gentrification in Little Jamaica.",
    links: [src("https://www.instagram.com/p/Cax4DiPpzrF/?hl=en"), pic("https://i.imgur.com/CFdlfhd.png")] },
  recoveryWebinar: { year: 2022, title: "Little Jamaica Recovery Plan webinar",
    text: "The Black Business and Professional Association, through its Little Jamaica initiative and with the City's Economic Development and Culture Division and Confronting Anti-Black Racism Unit, presented The Recovery Plan, a webinar to help small businesses hit by the pandemic and prolonged light rail construction adapt and plan their recovery.",
    links: [src("https://www.instagram.com/p/CC7f0z5FyLt/?hl=en"), pic("https://i.imgur.com/xx5cdWX.png")] },
  heritageTour: { year: 2022, title: "Little Jamaica Heritage Walking Tour",
    text: "A walking tour in Little Jamaica hosted by Heritage Toronto and the Black Business and Professional Association.",
    links: [pic("https://i.imgur.com/dFfDGMt.jpeg")] },
  youthVisioning: { year: 2023, title: "Little Jamaica youth visioning discussion",
    text: "CP Planning hosted a discussion for youth in Little Jamaica on paths into work that creates affordable housing for lower-income residents being displaced by rising housing prices.",
    links: [src("https://www.instagram.com/p/Cq50BpJJXH6/?hl=en"), pic("https://i.imgur.com/NYueuQR.jpeg")] },
  foodDrive: { year: 2023, title: "Keele Eglinton Residents food drive",
    text: "Keele Eglinton Residents, with Toronto Black Farmers, hosted a food drive providing healthy food baskets to residents of the neighbourhood.",
    links: [src("https://www.instagram.com/p/CwRIXpwN3MF/?hl=en"), pic("https://i.imgur.com/nEZydAv.png")] },
  planningWorkshop: { year: 2024, title: "Community planning workshop in Little Jamaica",
    text: "An education session on community land trusts, Black Urbanism TO's journey to activating the first B3 (Black-led, Black-focused and Black-serving) land trust in Ontario, defining public space and more.",
    links: [src("https://www.instagram.com/p/C7pWGQRvn6w/?img_index=1"), pic("https://i.imgur.com/Ly7hIg2.png")] },
  mm2220: { year: 2024, title: "City Council adopts motion MM22.20",
    text: "In October 2024 City Council adopted MM22.20, Requesting Metrolinx to Provide Transparency and Accountability on the Eglinton Crosstown, moved by Councillor Josh Matlow and seconded by Councillor Mike Colle. It asked the Province to launch a public inquiry into the delays, the relationship between Metrolinx and its contracted consortium Crosslinx, and the increased costs, and invited the Minister of Transportation and Metrolinx's CEO to explain the delays, the completion date, the additional cost, and the supports they would give affected residents and businesses.",
    links: [src("https://secure.toronto.ca/council/agenda-item.do?item=2024.MM22.20")] },
  townhall: { year: 2024, title: "Community town hall on developments in Little Jamaica",
    text: "BUTO, with its community partners Studio M and Reclaim Rebuild Eg West, hosted a community gathering on where the new developments are, what a coordinated community benefits strategy could look like, and how the Little Jamaica Community Land Trust can navigate this on behalf of the community.",
    links: [src("https://www.instagram.com/p/DC6ztDVxATc/?hl=en&img_index=1"), pic("https://i.imgur.com/eHHGsys.jpeg")] },
  devPlan: { year: 2025, title: "Little Jamaica Community Development Plan",
    text: "CP Planning worked with community and industry partners on a Community Development Action Plan for Little Jamaica: supporting collaboration between local leaders and movements, protecting and improving access to community spaces, more support and investment for affordable housing, and inclusive local economic development and wealth building.",
    links: [src("https://www.instagram.com/p/DHqsX6GMrXl/?img_index=1"), pic("https://i.imgur.com/7SnicwF.jpeg")] },
  janesWalk: { year: 2025, title: "History of Little Jamaica walking tour",
    text: "Black Urbanism Toronto and Jane's Walk led a walking tour sharing stories of migration, music, resistance and revival in Eglinton West's Little Jamaica.",
    links: [src("https://www.instagram.com/p/DIzqBk3svHn/?hl=en&img_index=1"), pic("https://i.imgur.com/IazDg90.jpeg"), pic("https://i.imgur.com/EOLgAEk.jpeg", "Picture 2")] },
};

// ---- Narratives --------------------------------------------------------------

export const NARRATIVES = [
  {
    id: "blocks",
    title: "Blocks",
    palette: "blocks",
    personality: "steps",
    intro: "Little Jamaica block by block: Eglinton Avenue West from Marlee Avenue towards Dufferin Street, following Marcus Pereira's Little Jamaica Walking Tour.",
    stops: [
      {
        id: "marlee-to-oakwood",
        view: { lng: -79.43927, lat: 43.69825, heading: 20, pitch: -40, range: 850 },
        title: "Marlee Avenue to Oakwood Avenue",
        text: "The walk begins at Marlee Avenue. Between Marlee and Oakwood, Eglinton Avenue West holds the record shops, patty shops, barbershops and beauty supply that made Little Jamaica a cultural, economic and social hub for Toronto's Black and Caribbean communities.",
        pips: [
          {
            id: "eglinton-west-station",
            ...at("cedarvale"),
            summary: "Farmland, farmhouses and ravines until the early 1930s.",
            description: [TEXT.farmland],
            facts: [],
            links: [LINKS.cedarvale1915],
          },
          {
            id: "eglinton-avenue",
            ...at("marlee"),
            name: "Eglinton Avenue",
            summary: "Where the name Eglinton comes from.",
            description: TEXT.origins,
            facts: [
              "Little Jamaica, also known as “Eg West” or “Eglinton West”, is a three-kilometre stretch of Eglinton Avenue West from Keele Street to Marlee Avenue.",
              "Tavern keeper John Montgomery settled in the area in 1830.",
            ],
          },
          {
            id: "coffee-time",
            ...at("coffeeTime"),
            summary: "Gathering spot for the Little Jamaica Walking Tour, 1471 Eglinton Avenue West.",
            description: [
              "Marcus Pereira's walking tour gathers here. Marcus is a lifelong resident of Little Jamaica: his father immigrated here from Grenada in 1988, and Marcus was born here 12 years later.",
              "The tour walks the neighbourhood to explore the local businesses, cultural landmarks and people that helped build and sustain it over generations, and ends with lunch and local Caribbean cuisine.",
            ],
          },
          {
            id: "marlington",
            ...at("marlington"),
            summary: "Home to many of the first women of the West Indian Domestic Scheme.",
            description: [...TEXT.domesticScheme, TEXT.domesticConditions, ...TEXT.domesticLegacy],
            facts: [
              "1550 Eglinton Avenue West.",
              "The scheme aimed to bring just 100 women; around 3,000 came, from Jamaica, Trinidad, Grenada, Barbados, Guyana, Antigua and other countries.",
            ],
            links: LINKS.domestic,
          },
          {
            id: "trejah-isle",
            ...at("trejah"),
            summary: "Once King Culture, one of the most influential reggae record shops and studios outside the Caribbean.",
            description: [...TEXT.reggaeScene, ...TEXT.trejah],
            facts: ["Renamed Trejah Isle in 1980 by Nana McLean, the Queen of Canadian Reggae music."],
            links: LINKS.trejah,
          },
          {
            id: "raps",
            ...at("raps"),
            summary: "Smoked jerk chicken into the early hours, since 1982.",
            description: TEXT.raps,
            facts: ["Founded by Horace “RAP” Rose, a reggae music producer."],
          },
          {
            id: "monicas",
            ...at("monicas"),
            summary: "Serving the Caribbean community since the late 1960s.",
            description: [...TEXT.monicas, TEXT.monicasNow],
            facts: ["Canada's first hip hop song, “Ladies Delight” by Mr. Q, was recorded in this building."],
          },
          {
            id: "reggae-lane",
            ...at("reggaeLane"),
            summary: "A 1,200-square-foot mural celebrating Little Jamaica's reggae legacy.",
            description: [...TEXT.reggaeLane, TEXT.farmersMarket[0]],
            facts: ["Designated in 2015.", "Designed by artist Adrian Hayles, who mentored local youth."],
            links: LINKS.reggaeLane,
          },
          {
            id: "barbers-of-eglinton",
            ...at("barbers"),
            summary: "Barbershops: more than a haircut.",
            description: TEXT.barbers,
          },
          {
            id: "randys",
            ...at("randys"),
            summary: "One of the best-known patty shops in the city, founded here in 1979.",
            description: [TEXT.randys, TEXT.pattyWar],
            facts: ["Founded by Randy Fung, Raymond Fung and Donald Lee-Sue."],
            links: LINKS.randys,
          },
        ],
      },
      {
        id: "oakwood-to-glenholme",
        view: { lng: -79.44391, lat: 43.69715, heading: 20, pitch: -40, range: 650 },
        title: "Oakwood Avenue to Glenholme Avenue",
        text: "West of Oakwood the walk passes the new Oakwood station, one of Little Jamaica's longest-standing Black-owned businesses, the site of the neighbourhood's first Black business, and the street where the story of the Black Action Defence Committee is told.",
        pips: [
          {
            id: "oakwood-station",
            ...at("oakwood"),
            summary: "The Crosstown LRT ripped through the neighbourhood for over a decade.",
            description: [...TEXT.lrt, ...TEXT.lrtCompensation],
            facts: TEXT.lrtFacts,
            links: LINKS.storefronts,
          },
          {
            id: "jamall-tailors",
            ...at("jamall"),
            summary: "Custom suits at Eglinton and Oakwood for more than four decades.",
            description: [...TEXT.jamall, TEXT.jamallLrt],
            facts: ["Founded by master tailor Vernal Small."],
          },
          {
            id: "nathan-redmon",
            ...at("timesRoad"),
            summary: "The first Black business in Little Jamaica.",
            description: TEXT.redmon,
            facts: ["Nathan Redmon arrived in Toronto from Chicago in 1913."],
            links: LINKS.redmon,
          },
          {
            id: "glenholme-badc",
            ...at("glenholme"),
            summary: "The Black Action Defence Committee and the fight against police violence.",
            description: TEXT.badc,
            facts: ["The BADC was founded by Dudley Laws, Charlie Roach, Sherona Hall and Lennox Farrel."],
            links: LINKS.badc,
          },
        ],
      },
      {
        id: "glenholme-to-dufferin",
        view: { lng: -79.44752, lat: 43.69630, heading: 20, pitch: -40, range: 650 },
        title: "Glenholme Avenue to Dufferin Street",
        text: "Towards Dufferin, the walk reaches the Jimmy Wisdom mural at 1744 Eglinton Avenue West, honouring the barber known as the “father” of Little Jamaica, and the Maria A. Shchuka Library.",
        pips: [
          {
            id: "jimmy-wisdom-mural",
            ...at("wisdom"),
            summary: "Honouring Jimmy Wisdom, the “father” of Little Jamaica.",
            description: TEXT.wisdom,
            facts: ["1744 Eglinton Avenue West."],
          },
          {
            id: "library",
            ...at("library"),
          },
        ],
      },
    ],
  },

  {
    id: "history",
    title: "History",
    palette: "history",
    personality: "history",
    intro: "How Eglinton West became Little Jamaica, drawn from Marcus Pereira's walking tour and his Little Jamaica Resistance Archive, “a living counter-archive” of the spaces, organizations, people and everyday acts of resistance in Little Jamaica.",
    stops: [
      {
        id: "origins",
        view: { lng: -79.44025, lat: 43.69817, heading: 20, pitch: -40, range: 1100 },
        title: "Origins and farmland",
        years: "1830 to the 1930s",
        text: "Tavern keeper John Montgomery settled here in 1830. Until the early 1930s the area was largely farmland, with a few farmhouses and several ravines. Nathan Redmon, one of Toronto's earliest Black entrepreneurs, arrived in 1913 and built the first Black business in what would become Little Jamaica.",
        pips: [
          {
            id: "hist-eglinton-name",
            ...at("marlee"),
            name: "The name Eglinton",
            year: 1830,
            summary: "John Montgomery settles in the area.",
            description: [TEXT.origins[0]],
          },
          {
            id: "hist-redmon",
            ...at("timesRoad"),
            year: 1913,
            summary: "Nathan Redmon arrives from Chicago and founds Redmon Haulage.",
            description: TEXT.redmon,
            links: LINKS.redmon,
          },
          {
            id: "hist-cedarvale",
            ...at("cedarvale"),
            name: "Cedarvale lots developed",
            year: 1930,
            yearLabel: "Early 1930s",
            summary: "Farmland gives way to housing.",
            description: [TEXT.farmland],
            links: [LINKS.cedarvale1915],
          },
        ],
      },
      {
        id: "postwar",
        view: { lng: -79.44464, lat: 43.69710, heading: 20, pitch: -40, range: 850 },
        title: "Post-war settlement and the Domestic Scheme",
        years: "1940s to 1960s",
        text: "After the Second World War, Toronto entered a time of major city development. Newcomers, mostly from Italy, Portugal and Germany, arrived to build new lives, and some began investing in housing and businesses on Eglinton Avenue; many helped build the city, working in construction, machine operation or as farm hands. From 1955 the West Indian Domestic Scheme brought Caribbean women to Canada, and from the early 1960s Jamaican musicians followed.",
        pips: [
          {
            id: "hist-marlington",
            ...at("marlington"),
            name: "The West Indian Domestic Scheme",
            year: 1955,
            summary: "Caribbean women arrive to work in domestic service.",
            description: [...TEXT.domesticScheme, TEXT.domesticConditions, ...TEXT.domesticLegacy],
            links: LINKS.domestic,
          },
          {
            id: "hist-wisdom-arrives",
            ...at("wisdom"),
            name: "Wisdom's Barbershop",
            year: 1968,
            yearLabel: "Late 1960s",
            summary: "Jimmy Wisdom arrives from Jamaica and opens his barbershop.",
            description: TEXT.wisdom.slice(0, 2),
          },
          {
            id: "hist-monicas",
            ...at("monicas"),
            name: "Monica's",
            year: 1968,
            yearLabel: "Late 1960s",
            summary: "Monica and George Lewis buy the building.",
            description: TEXT.monicas,
          },
        ],
        events: [EVENTS.musiciansDrafted],
      },
      {
        id: "reggae-years",
        view: { lng: -79.44320, lat: 43.69725, heading: 20, pitch: -40, range: 650 },
        title: "Little Jamaica and the reggae years",
        years: "1970s and 1980s",
        text: TEXT.housing + " By the late 1970s Little Jamaica was the country's reggae hotspot.",
        pips: [
          {
            id: "hist-randys",
            ...at("randys"),
            year: 1979,
            summary: "Randy's opens with a patty recipe sourced from Jamaica.",
            description: [TEXT.randys, TEXT.pattyWar],
            links: LINKS.randys,
          },
          {
            id: "hist-trejah",
            ...at("trejah"),
            year: 1980,
            summary: "Nana McLean buys King Culture and renames it Trejah Isle.",
            description: [TEXT.reggaeScene[1], ...TEXT.trejah],
            links: LINKS.trejah,
          },
          {
            id: "hist-raps",
            ...at("raps"),
            year: 1982,
            summary: "Horace “RAP” Rose opens Raps for late-night Caribbean food.",
            description: TEXT.raps,
          },
          {
            id: "hist-badc",
            ...at("glenholme"),
            name: "Lester Donaldson and the BADC",
            year: 1988,
            summary: "Lester Donaldson is shot and killed by Toronto police.",
            description: TEXT.badc.slice(0, 2),
            links: LINKS.badc.slice(0, 3),
          },
        ],
        events: [EVENTS.cfrb, EVENTS.pattyWar, EVENTS.lawson],
      },
      {
        id: "nineties-two-thousands",
        view: { lng: -79.44222, lat: 43.69728, heading: 20, pitch: -40, range: 650 },
        title: "The 1990s and 2000s",
        years: "1990 to 2008",
        text: "The sources for this map say less about these years. They record the protest of 1992 and what came of it, the start of the More Than a Haircut program in Eglinton's barbershops, and the founding of Metrolinx and the announcement of the Crosstown LRT.",
        pips: [
          {
            id: "hist-barbers",
            ...at("barbers"),
            name: "More Than a Haircut",
            year: 2006,
            summary: "Conversations for Black fathers in Eglinton's barbershops.",
            description: TEXT.barbers.slice(0, 2),
          },
        ],
        events: [EVENTS.yonge1992, EVENTS.metrolinxFounded, EVENTS.lrtAnnounced2007],
      },
      {
        id: "crosstown",
        view: { lng: -79.45777, lat: 43.69378, heading: 20, pitch: -40, range: 4400 },
        title: "The Crosstown years",
        years: "2009 to 2019",
        text: "The $13 billion Eglinton Crosstown LRT ripped through the neighbourhood for over a decade. Construction waste and hoarding blocked businesses off, and the opening date slipped again and again. In the same years, Reggae Lane was designated, and Jimmy Wisdom, the “father” of Little Jamaica, died in 2019.",
        pips: [
          {
            id: "hist-tunnelling",
            ...at("keele"),
            name: "Tunnelling begins on Eglinton",
            year: 2013,
            summary: "Eglinton near Keele is cut to one lane each way.",
            description: [TEXT.tunnelling],
            links: LINKS.tunnelling,
          },
          {
            id: "hist-reggae-lane",
            ...at("reggaeLane"),
            name: "Reggae Lane mural unveiled",
            year: 2015,
            summary: "The Reggae Lane mural is unveiled on September 19, 2015.",
            description: TEXT.reggaeLane.slice(0, 2),
            links: LINKS.reggaeLane,
          },
          {
            id: "hist-wisdom-way",
            ...at("wisdom"),
            name: "Jimmy Wisdom Way and mural",
            year: 2019,
            summary: "After Jimmy Wisdom's death, the City names Jimmy Wisdom Way.",
            description: [TEXT.wisdom[2]],
          },
        ],
        events: [EVENTS.lrt2009, EVENTS.lrt2011, EVENTS.struggling2015, EVENTS.delay2016, EVENTS.closures2017, EVENTS.delay2019],
      },
      {
        id: "resistance",
        view: { lng: -79.44304, lat: 43.69482, heading: 20, pitch: -40, range: 1100 },
        title: "Resistance and rebuilding",
        years: "2020 to today",
        text: "From 2020, COVID-19 deepened the damage of the construction years, and the community answered: protests calling for compensation, mutual aid and grants for Black businesses and residents, studies and plans for Black futures on Eglinton, council motions, and in 2024 the Little Jamaica Community Land Trust. The LRT finally opened in February 2026.",
        pips: [
          {
            id: "hist-bana",
            ...at("marleeOakwood"),
            name: "Bana on the Block",
            year: 2020,
            summary: "Reclaim Rebuild Eg West blocks Eglinton between Marlee and Oakwood.",
            description: [TEXT.bana],
            links: LINKS.bana,
          },
          {
            id: "hist-farmers-market",
            ...at("reggaeLane"),
            name: "Afro-Caribbean Farmers' Market",
            year: 2022,
            summary: "A weekly summer market opens in the Reggae Lane parking lot.",
            description: [
              "Hosted in the Reggae Lane parking lot, the weekly summer market featured affordable, ethical, local and organically grown food of diasporic cultural origin.",
              TEXT.farmersMarket[1],
            ],
            links: LINKS.farmersMarket,
          },
          {
            id: "hist-nia",
            ...at("nia"),
            name: "“Nothing for Us Without Us” screening",
            year: 2024,
            summary: "A documentary on anti-Black racism and urban development in Little Jamaica.",
            description: [TEXT.nia],
            links: LINKS.nia,
          },
          {
            id: "hist-land-trust",
            ...at("monicas"),
            name: "Little Jamaica Community Land Trust",
            year: 2024,
            summary: "Black Urbanism Toronto launches a Black-led land trust.",
            description: [TEXT.landTrust, TEXT.monicasNow],
            links: LINKS.landTrust,
          },
          {
            id: "hist-zines",
            ...at("studioM"),
            name: "Heritage Zine Project showcase",
            year: 2025,
            summary: "Reclaim Rebuild Eg West launches its heritage zines at Studio M.",
            description: [TEXT.zines],
            links: LINKS.zines,
          },
          {
            id: "hist-lrt-opens",
            ...at("oakwood"),
            name: "The Crosstown LRT opens",
            year: 2026,
            summary: "The line finally opens in February 2026.",
            description: [TEXT.lrt[1], TEXT.lrtCompensation[1]],
            facts: TEXT.lrtFacts,
          },
        ],
        events: [
          EVENTS.blackFuturesKickoff, EVENTS.butoConsultations, EVENTS.province3m, EVENTS.businessGrant,
          EVENTS.butoReport, EVENTS.infographic2020, EVENTS.toryStatement, EVENTS.mm2436, EVENTS.jillAndrew,
          EVENTS.tenantRelief, EVENTS.blackFuturesReport, EVENTS.berg, EVENTS.payout2021, EVENTS.cityDiscussion,
          EVENTS.infographic2021, EVENTS.bana2, EVENTS.pathways, EVENTS.mentalHealth, EVENTS.recoveryWebinar,
          EVENTS.heritageTour, EVENTS.youthVisioning, EVENTS.foodDrive, EVENTS.planningWorkshop, EVENTS.mm2220,
          EVENTS.townhall, EVENTS.devPlan, EVENTS.janesWalk,
        ],
      },
    ],
  },

  {
    id: "community",
    title: "Community Spaces",
    palette: "community",
    personality: "steps",
    intro: "The barbershops, record shops, restaurants, lanes and hubs where Little Jamaica gathers.",
    stops: [
      {
        id: "barbershops",
        view: { lng: -79.44499, lat: 43.69690, heading: 20, pitch: -40, range: 750 },
        title: "Barbershops",
        text: "Barbershops are an important cultural space within the Black community and essential meeting places for Black men and fathers to socialize, exchange ideas and take part in the community. Jimmy Wisdom's barbershop served as an informal community centre for more than fifty years.",
        pips: [
          {
            id: "comm-barbers",
            ...at("barbers"),
            summary: "Home of the More Than a Haircut conversations for Black fathers.",
            description: TEXT.barbers,
          },
          {
            id: "comm-wisdom",
            ...at("wisdom"),
            name: "Wisdom's Barbershop and the Jimmy Wisdom mural",
            summary: "Haircuts, mentorship and support for over fifty years.",
            description: TEXT.wisdom,
          },
        ],
      },
      {
        id: "music",
        view: { lng: -79.44138, lat: 43.69743, heading: 20, pitch: -40, range: 650 },
        title: "Music, food and Reggae Lane",
        text: "Caribbean residents transformed Eglinton Avenue into a home away from home, with reggae parties running through the late hours of the night. Record shops, late-night food and Reggae Lane keep that legacy alive, and in summer the Afro-Caribbean Farmers' Market takes over the lane.",
        pips: [
          {
            id: "comm-trejah",
            ...at("trejah"),
            summary: "The record shop that kept reggae alive on Eglinton.",
            description: TEXT.trejah,
            links: LINKS.trejah,
          },
          {
            id: "comm-raps",
            ...at("raps"),
            summary: "Opened in 1982 so musicians had somewhere to eat late at night.",
            description: TEXT.raps,
          },
          {
            id: "comm-reggae-lane",
            ...at("reggaeLane"),
            name: "Reggae Lane and the Afro-Caribbean Farmers' Market",
            summary: "A mural to the music, and a market for the community.",
            description: [...TEXT.reggaeLane.slice(0, 2), ...TEXT.farmersMarket],
            links: [...LINKS.reggaeLane, ...LINKS.farmersMarket],
          },
        ],
      },
      {
        id: "hubs",
        view: { lng: -79.44407, lat: 43.69482, heading: 20, pitch: -40, range: 1100 },
        title: "Hubs for gathering and organizing",
        text: "Little Jamaica organizes in its own spaces: Monica's, home of the Little Jamaica Community Land Trust; Studio M, where Reclaim Rebuild Eg West launched its heritage zines; the Nia Centre; the library; and the street itself.",
        pips: [
          {
            id: "comm-monicas",
            ...at("monicas"),
            name: "Monica's and the Little Jamaica Community Land Trust",
            summary: "A community hub since the late 1960s, now home to the land trust.",
            description: [TEXT.monicas[0], TEXT.monicas[1], TEXT.monicasNow, TEXT.landTrust],
            links: LINKS.landTrust,
          },
          {
            id: "comm-studio-m",
            ...at("studioM"),
            summary: "Where the Little Jamaica Heritage Zine Project was launched.",
            description: [TEXT.zines],
            links: LINKS.zines,
          },
          {
            id: "comm-nia",
            ...at("nia"),
            summary: "Host of the “Nothing for Us Without Us” screening and panel.",
            description: [TEXT.nia],
            links: LINKS.nia,
          },
          {
            id: "comm-library",
            ...at("library"),
          },
          {
            id: "comm-bana",
            ...at("marleeOakwood"),
            name: "Bana on the Block",
            summary: "A protest and celebration of Little Jamaica's Black-owned businesses.",
            description: [TEXT.bana, TEXT.bana2],
            links: [...LINKS.bana, ...LINKS.bana2],
          },
        ],
      },
    ],
  },

  {
    id: "barriers",
    title: "Barriers and challenges",
    palette: "barriers",
    personality: "steps",
    intro: "Transit construction, policing, discrimination and the fight for compensation: what Little Jamaica has faced, and how it has resisted.",
    stops: [
      {
        id: "crosstown-lrt",
        view: { lng: -79.45837, lat: 43.69398, heading: 20, pitch: -40, range: 4250 },
        title: "The Crosstown LRT",
        text: "The Metrolinx Crosstown LRT is widely cited as a major catalyst for gentrification in Little Jamaica. Announced in 2007 to open in 2018, the $13 billion project ripped through the neighbourhood for over a decade, and finally opened in February 2026.",
        pips: [
          {
            id: "barr-oakwood",
            ...at("oakwood"),
            name: "Oakwood station: the LRT disaster",
            summary: "13% fewer Black residents, 75% higher housing prices, over 140 Black-owned businesses closed.",
            description: TEXT.lrt,
            facts: TEXT.lrtFacts,
            links: LINKS.storefronts,
          },
          {
            id: "barr-tunnelling",
            ...at("keele"),
            name: "Tunnelling begins on Eglinton",
            summary: "In 2013 Eglinton near Keele was cut to one lane each way.",
            description: [TEXT.tunnelling],
            links: LINKS.tunnelling,
          },
        ],
        events: [EVENTS.lrt2009, EVENTS.lrt2011, EVENTS.delay2016, EVENTS.delay2019, EVENTS.mm2220],
      },
      {
        id: "closures-compensation",
        view: { lng: -79.44181, lat: 43.69738, heading: 20, pitch: -40, range: 650 },
        title: "Closures and compensation",
        text: "Businesses along Eglinton were blocked off by construction waste and hoarding, and many closed. Business owners, residents and politicians called for compensation; to date, Metrolinx has offered only a $3,000 payout.",
        pips: [
          {
            id: "barr-bana",
            ...at("marleeOakwood"),
            name: "Bana on the Block",
            summary: "A 2020 protest against Metrolinx's mismanagement of the LRT construction.",
            description: [TEXT.bana],
            links: LINKS.bana,
          },
          {
            id: "barr-jamall",
            ...at("jamall"),
            summary: "Still open after the long years of construction.",
            description: [TEXT.jamallLrt, TEXT.jamall[0]],
          },
        ],
        events: [EVENTS.struggling2015, EVENTS.closures2017, EVENTS.province3m, EVENTS.toryStatement, EVENTS.mm2436, EVENTS.jillAndrew, EVENTS.payout2021],
      },
      {
        id: "policing",
        view: { lng: -79.44529, lat: 43.69677, heading: 20, pitch: -40, range: 650 },
        title: "Policing and the Black Action Defence Committee",
        text: "Little Jamaica has a long history of Black-led resistance, dating back to the 1980s with the Black Action Defence Committee, formed in response to the increasing wave of police violence against Black people.",
        pips: [
          {
            id: "barr-badc",
            ...at("glenholme"),
            summary: "Where Lester Donaldson was shot and killed by Toronto police in 1988.",
            description: TEXT.badc,
            links: LINKS.badc,
          },
        ],
      },
      {
        id: "housing-domestic-scheme",
        view: { lng: -79.44196, lat: 43.69769, heading: 20, pitch: -40, range: 650 },
        title: "Housing discrimination and the Domestic Scheme",
        text: TEXT.housing,
        pips: [
          {
            id: "barr-marlington",
            ...at("marlington"),
            name: "The Domestic Scheme's conditions",
            summary: "Confined to domestic work, on average $35 a month.",
            description: [TEXT.domesticScheme[1], TEXT.domesticConditions, TEXT.domesticLegacy[0]],
            links: LINKS.domestic,
          },
        ],
      },
      {
        id: "patty-war",
        view: { lng: -79.44238, lat: 43.69718, heading: 20, pitch: -40, range: 650 },
        title: "The Beef Patty War",
        text: "In 1985 the Canadian government tried to stop Jamaican restaurants from calling their patties “beef patties”.",
        pips: [
          {
            id: "barr-randys",
            ...at("randys"),
            summary: "Fined in 1985 for calling a patty a “beef patty”.",
            description: [TEXT.pattyWar, TEXT.randys],
            links: LINKS.randys,
          },
        ],
      },
    ],
  },
];
