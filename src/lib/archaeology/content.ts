/**
 * Content for /arqueologia — a reference-grade, single-page site about
 * archaeology as a discipline: what it studies, how it works, and what it
 * has found. Facts here are drawn from standard archaeological literature;
 * the handful of recent, date-sensitive claims (LiDAR survey numbers, the
 * 2022 Nobel Prize) were checked against current sources rather than
 * relying on memory alone.
 */

export interface Period {
  id: string;
  name: string;
  range: string;
  region: string;
  summary: string;
}

/**
 * The "three-age system" (Stone → Bronze → Iron), devised by the Danish
 * curator C. J. Thomsen in the 1830s to organize museum collections, is
 * the default periodization taught in most introductions to archaeology.
 * It describes technological change in Afro-Eurasia reasonably well. It
 * does not transfer cleanly to the Americas, Australia, or the Pacific,
 * where societies followed entirely different trajectories — treating it
 * as a universal ladder of "progress" is now recognized as a Eurocentric
 * distortion, not a neutral timeline. It's presented here for what it is:
 * one regional framework, not a law of history.
 */
export const PERIODS: Period[] = [
  {
    id: "paleolithic",
    name: "Paleolithic",
    range: "~3.3 million – 12,000 years ago",
    region: "Old World framework",
    summary:
      "The Old Stone Age. Begins with the oldest known stone tools (Lomekwi, Kenya, ~3.3 million years ago — older than the genus Homo itself) and ends with the retreat of the last Ice Age. Covers the overwhelming majority of the human — and pre-human — past: hunting and gathering, the control of fire, the first art (cave painting, carved figurines), and the dispersal of our species out of Africa.",
  },
  {
    id: "mesolithic",
    name: "Mesolithic",
    range: "~12,000 – 10,000 years ago",
    region: "Regionally variable",
    summary:
      "A transitional \"Middle Stone Age\" as post-Ice Age climates and landscapes shifted. Hunter-gatherer groups adapted to warmer, more forested environments with smaller, more specialized stone tools (microliths) — the world immediately before, and in places overlapping with, the shift to farming.",
  },
  {
    id: "neolithic",
    name: "Neolithic",
    range: "from ~10,000 BCE",
    region: "Fertile Crescent first",
    summary:
      "The New Stone Age: the Neolithic Revolution, in which people in the Fertile Crescent (and, independently, several other regions worldwide) domesticated plants and animals. Farming enabled permanent settlements, population growth, pottery, and — at sites like Göbekli Tepe — monumental construction that may predate agriculture rather than follow from it.",
  },
  {
    id: "bronze",
    name: "Bronze Age",
    range: "~3300 – 1200 BCE",
    region: "Near East / Aegean",
    summary:
      "Copper alloyed with tin produced bronze — harder and more useful than either metal alone. Cities, states, writing (cuneiform, hieroglyphs), and long-distance trade networks emerge. The period ends abruptly across the Eastern Mediterranean around 1200 BCE in the still not fully explained \"Bronze Age Collapse.\"",
  },
  {
    id: "iron",
    name: "Iron Age",
    range: "from ~1200 BCE",
    region: "Old World framework",
    summary:
      "Iron, more abundant than tin and copper ore, became the dominant metal for tools and weapons as Bronze Age states fragmented. The label is a technological convenience; by this point, in many regions, archaeology increasingly overlaps with written history.",
  },
];

export interface DatingMethod {
  id: string;
  name: string;
  range: string;
  howItWorks: string;
}

export const DATING_METHODS: DatingMethod[] = [
  {
    id: "stratigraphy",
    name: "Stratigraphy (relative)",
    range: "Any depth",
    howItWorks:
      "The Law of Superposition: undisturbed layers of soil and debris are deposited over time, so a lower layer is older than the layer above it. This tells you the order events happened in, not a calendar date — archaeologists formalize these relationships with a Harris Matrix, a diagram of every layer's position relative to every other.",
  },
  {
    id: "radiocarbon",
    name: "Radiocarbon (¹⁴C) dating",
    range: "Up to ~50,000 years",
    howItWorks:
      "Living things absorb carbon-14 at a roughly constant atmospheric ratio; once an organism dies, the ¹⁴C it contains decays at a known rate (half-life 5,730 years) without being replenished. Measuring how much remains in bone, wood, charcoal, or shell gives an age. Developed by Willard Libby in 1949 (Nobel Prize, 1960); modern results are calibrated against tree-ring and other independent records, because the atmospheric ¹⁴C ratio itself has drifted over time.",
  },
  {
    id: "dendrochronology",
    name: "Dendrochronology",
    range: "Up to ~14,000 years (with overlapping records)",
    howItWorks:
      "Trees add one growth ring per year, and ring width varies with that year's conditions — creating a pattern shared by every tree in a region for that year. Overlapping ring patterns from living trees, timber, and preserved wood chain together into a continuous calendar, datable to the exact year, and are also what radiocarbon dates are calibrated against.",
  },
  {
    id: "luminescence",
    name: "Thermoluminescence / OSL",
    range: "~300 to 500,000+ years",
    howItWorks:
      "Minerals in pottery, burnt flint, or buried sediment trap energy from background radiation over time. Heating (in a kiln, or a hearth fire) or sunlight exposure (before burial) resets that trapped signal to zero. Re-heating the sample in a lab releases the light (\"luminescence\") that has since re-accumulated, giving the time since it was last fired or last saw daylight.",
  },
  {
    id: "potassium-argon",
    name: "Potassium-argon / Ar-Ar dating",
    range: "~100,000 to millions of years",
    howItWorks:
      "Radioactive potassium-40 in volcanic rock decays to argon-40 at a known rate. Because it needs volcanic material, it can't date bones or artifacts directly — but it dates the volcanic ash layers sandwiching them, which is how the earliest hominin sites (Olduvai Gorge among them) are dated.",
  },
];

export interface Discovery {
  id: string;
  name: string;
  place: string;
  when: string;
  found: string;
  significance: string;
}

export const DISCOVERIES: Discovery[] = [
  {
    id: "gobekli-tepe",
    name: "Göbekli Tepe",
    place: "Southeastern Turkey",
    when: "Site: ~9600 BCE · Excavated from 1995",
    found:
      "Circular enclosures of massive, carved T-shaped limestone pillars, some over 5 meters tall, built by hunter-gatherers using only stone tools.",
    significance:
      "Predates pottery, metal, the wheel, and — by current dating — agriculture itself, forcing a rethink of the old assumption that farming had to come before large-scale cooperative building and organized religion. Excavation began under Klaus Schmidt.",
  },
  {
    id: "catalhoyuk",
    name: "Çatalhöyük",
    place: "Central Turkey",
    when: "~7500 BCE",
    found:
      "One of the largest and best-preserved Neolithic settlements known: densely packed mudbrick houses with no streets, entered by ladder through the roof.",
    significance:
      "A rare, detailed window into an early farming town at the scale of thousands of people, including its domestic art, burials beneath house floors, and social organization.",
  },
  {
    id: "pompeii",
    name: "Pompeii & Herculaneum",
    place: "Bay of Naples, Italy",
    when: "Buried 79 CE · Rediscovered from 1738 (Herculaneum) / 1748 (Pompeii)",
    found:
      "Entire Roman towns buried, and in large part preserved, by the eruption of Mount Vesuvius — buildings, wall paintings, everyday objects, and casts of the victims themselves, formed from the voids their bodies left in the hardened ash.",
    significance:
      "The single richest surviving snapshot of daily life in the Roman world, precisely because catastrophe froze it rather than centuries of ordinary reuse and demolition.",
  },
  {
    id: "rosetta-stone",
    name: "Rosetta Stone",
    place: "Egypt (found near Rosetta / Rashid)",
    when: "Carved 196 BCE · Found 1799",
    found:
      "A decree honoring Ptolemy V, inscribed in the same text three times: Egyptian hieroglyphs, Egyptian Demotic script, and Ancient Greek.",
    significance:
      "Because the Greek could be read, it gave Jean-François Champollion the key to decipher hieroglyphs in 1822 — opening the whole of pharaonic Egypt's own writing to modern scholarship for the first time in over a thousand years.",
  },
  {
    id: "tutankhamun",
    name: "Tomb of Tutankhamun",
    place: "Valley of the Kings, Egypt",
    when: "Buried ~1323 BCE · Found 1922",
    found:
      "A nearly untouched royal burial — an extraordinary rarity, since almost every other pharaoh's tomb had been looted in antiquity — found by Howard Carter after years of searching.",
    significance:
      "The best-preserved royal Egyptian burial ever found, with thousands of objects intact, and probably the single most famous archaeological discovery of the 20th century.",
  },
  {
    id: "terracotta-army",
    name: "Terracotta Army",
    place: "Near Xi'an, China",
    when: "Built ~210 BCE · Found 1974",
    found:
      "Discovered by farmers digging a well: thousands of life-sized terracotta soldiers, horses, and chariots, each individually detailed, guarding the tomb of Qin Shi Huang, China's first emperor.",
    significance:
      "A vast, still only partly excavated funerary complex demonstrating the scale of centralized labor and craft organization in early imperial China.",
  },
  {
    id: "antikythera",
    name: "Antikythera Mechanism",
    place: "Aegean Sea (shipwreck near Antikythera)",
    when: "Built ~150–100 BCE · Found 1901",
    found:
      "A corroded bronze geared device recovered from a shipwreck, later shown by X-ray and CT analysis to be a hand-cranked mechanical calculator that modeled the calendar, lunar phases, and positions of the known planets.",
    significance:
      "The most sophisticated known mechanical device from antiquity — nothing else of comparable complexity turns up in the archaeological or historical record for well over a thousand years afterward.",
  },
  {
    id: "sutton-hoo",
    name: "Sutton Hoo",
    place: "Suffolk, England",
    when: "Burial ~early 7th century CE · Found 1939",
    found:
      "An Anglo-Saxon ship burial, the ship's timbers long decayed but its outline preserved in the sand, containing a helmet, gold and garnet jewelry, and other grave goods of exceptional quality.",
    significance:
      "Overturned the idea of the early medieval \"Dark Ages\" in Britain as culturally impoverished, revealing sophisticated craftsmanship and far-reaching trade contacts.",
  },
];

export interface Subfield {
  id: string;
  name: string;
  description: string;
}

export const SUBFIELDS: Subfield[] = [
  { id: "prehistoric", name: "Prehistoric archaeology", description: "Societies before written records — the vast majority of the human past." },
  { id: "classical", name: "Classical archaeology", description: "Ancient Greece and Rome, often studied alongside surviving texts." },
  { id: "egyptology", name: "Egyptology", description: "Ancient Egypt specifically, combining archaeology with the study of hieroglyphic texts." },
  { id: "historical", name: "Historical archaeology", description: "Periods with written records, using material evidence to test, complicate, or fill gaps in the documentary account." },
  { id: "maritime", name: "Maritime / underwater archaeology", description: "Shipwrecks, submerged settlements, and harbor sites — the Antikythera mechanism came from this field." },
  { id: "bioarchaeology", name: "Bioarchaeology", description: "Human skeletal remains: health, diet, ancestry, cause of death, and increasingly, ancient DNA." },
  { id: "zooarchaeology", name: "Zooarchaeology", description: "Animal bones — domestication, diet, hunting strategy, and environment." },
  { id: "archaeobotany", name: "Archaeobotany", description: "Preserved seeds, pollen, and plant remains — diet, agriculture, and past environments." },
  { id: "experimental", name: "Experimental archaeology", description: "Physically replicating ancient technologies (flint-knapping, bronze casting, pyramid-hauling) to test how they were actually made and used." },
  { id: "forensic", name: "Forensic archaeology", description: "Archaeological excavation and recording methods applied to modern crime scenes and mass-grave investigations." },
];

export interface TechEntry {
  id: string;
  name: string;
  description: string;
}

export const TECHNOLOGIES: TechEntry[] = [
  {
    id: "lidar",
    name: "LiDAR",
    description:
      "Airborne lasers that measure the ground surface beneath dense vegetation. A 2018 survey by the PACUNAM LiDAR Initiative scanned roughly 2,100 km² of Guatemala's Petén jungle and revealed more than 60,000 previously unknown Maya structures — houses, causeways, defensive earthworks, and field systems — implying a far larger Classic Maya population than earlier estimates.",
  },
  {
    id: "geophysics",
    name: "Ground-penetrating radar & magnetometry",
    description:
      "Non-invasive survey techniques that detect buried walls, ditches, and disturbed soil without digging — used to map a site's likely extent and target excavation before the first shovel goes in.",
  },
  {
    id: "adna",
    name: "Ancient DNA (aDNA)",
    description:
      "Extracting and sequencing DNA preserved in ancient bone. Svante Pääbo's team sequenced the first Neanderthal genome in 2009 and identified an entirely unknown hominin group, the Denisovans, from a single finger bone the following year — work recognized with the 2022 Nobel Prize in Physiology or Medicine, and now routine for tracing ancient human migration and interbreeding.",
  },
  {
    id: "isotopes",
    name: "Isotope analysis",
    description:
      "The ratio of certain isotopes (strontium, oxygen) in tooth enamel reflects the geology and water of wherever a person grew up — letting researchers tell whether an individual buried at a site was born locally or arrived from somewhere else.",
  },
  {
    id: "photogrammetry",
    name: "Photogrammetry & 3D scanning",
    description:
      "Building precise 3D models from overlapping photographs, used to digitally preserve a site or artifact exactly as excavated — critical since excavation itself destroys the very context it records.",
  },
];

export interface EthicsTopic {
  id: string;
  heading: string;
  body: string;
}

export const ETHICS: EthicsTopic[] = [
  {
    id: "context",
    heading: "Context is the actual find",
    body:
      "An artifact pulled from the ground without recording exactly where, how deep, and alongside what — its context — loses most of its scientific value, no matter how beautiful it is. This is the central, practical reason looting is a scientific catastrophe and not just a property crime: the object survives, but the evidence it could have given about the people who made and used it is destroyed the moment it's removed without record.",
  },
  {
    id: "colonial-legacy",
    heading: "A colonial history",
    body:
      "Much of archaeology's 19th- and early-20th-century development was entangled with European colonialism — excavation frequently doubled as extraction, and museum collections in colonizing countries filled with material taken from colonized ones, often without consent. Modern archaeology has been reckoning openly with that history rather than treating it as separate from the discipline's science.",
  },
  {
    id: "repatriation",
    heading: "Repatriation",
    body:
      "Ongoing, unresolved debates include the Parthenon Marbles (removed to Britain in the early 1800s, claimed by Greece ever since) and the Benin Bronzes (looted by a British military expedition in 1897, with a growing number of museums now returning pieces to Nigeria). In the United States, the Native American Graves Protection and Repatriation Act (NAGPRA, 1990) legally requires institutions to return human remains and sacred and cultural objects to federally recognized tribes.",
  },
  {
    id: "indigenous-collaboration",
    heading: "Whose past is it",
    body:
      "A growing norm in the field is treating descendant and Indigenous communities as partners and authorities on their own heritage, not just subjects of study — shaping what gets excavated, how remains are handled, and who gets to interpret the results.",
  },
];

export interface GlossaryEntry {
  term: string;
  def: string;
}

export const ARCH_GLOSSARY: GlossaryEntry[] = [
  { term: "Context", def: "The precise location, depth, and surrounding material an object was found with — the information that gives an artifact scientific meaning beyond itself." },
  { term: "Stratigraphy", def: "The study of layered deposits and the sequence in which they were laid down; the basis of relative dating." },
  { term: "Harris Matrix", def: "A diagram recording every excavated layer's chronological relationship to every other, developed by Edward Harris in the 1970s." },
  { term: "Provenance", def: "An object's documented history of ownership and origin — critical for judging whether it was legally and scientifically excavated." },
  { term: "Typology", def: "Classifying artifacts by shared form to trace how a style or technology changed over time." },
  { term: "Seriation", def: "A relative dating method that orders artifacts by gradual changes in style or frequency." },
  { term: "Midden", def: "A refuse heap — often one of the richest sources of everyday evidence about diet and daily life at a site." },
  { term: "In situ", def: "Latin for \"in place\": an object or feature left, or found, exactly where it was originally deposited." },
];
