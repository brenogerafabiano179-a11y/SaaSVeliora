/**
 * The actual teaching content of DIMENSION 04. Every scene gets a short,
 * always-visible line and a longer, expandable explanation; every claim is
 * tagged with how grounded it is, using the same four-way classification
 * as lib/physics/spacetime.ts:
 *
 *   MATH            — a rigorously defined mathematical fact.
 *   PHYSICS         — an experimentally confirmed physical result.
 *   INTERPRETATION  — a real, seriously-held position in an open debate,
 *                     not something physics itself settles.
 *   ARTISTIC        — a visualization choice with no claim to accuracy.
 *
 * The goal is to never let the visuals imply more certainty than the
 * underlying idea actually has.
 */

export type ExplanationTag = "math" | "physics" | "interpretation" | "artistic";

export interface SceneExplanation {
  id: string;
  tag: ExplanationTag;
  short: string;
  full: string[];
}

export const TAG_LABEL: Record<ExplanationTag, string> = {
  math: "MATHEMATICAL FACT",
  physics: "CONFIRMED PHYSICS",
  interpretation: "OPEN INTERPRETATION",
  artistic: "ARTISTIC VISUALIZATION",
};

export const SCENE_EXPLANATIONS: SceneExplanation[] = [
  {
    id: "tesseract",
    tag: "math",
    short: "A tesseract — the 4D analogue of a cube. You're looking at its shadow.",
    full: [
      "A cube has 8 vertices, 12 edges, 6 faces. A tesseract (or 8-cell) is what you get by extending that exact pattern one dimension further: 16 vertices, 32 edges, 24 square faces, 8 cubic cells. It isn't a metaphor — it's a real, precisely defined object in four-dimensional Euclidean geometry, exactly as constructible as a cube is in three.",
      "You can't see it directly, for the same reason a being confined to a 2D sheet of paper couldn't directly see a cube: eyes and spatial intuition built for three dimensions can't perceive a fourth. What's on screen is a projection — the 4D equivalent of the shadow a wireframe cube casts on a wall. That shadow can show one square nested inside another, joined by diagonal lines, purely because the cube's far edges sit farther from the light and shrink in the projection. Nothing about the cube itself is nested; it's an artifact of viewing a higher-dimensional object from a lower-dimensional vantage point.",
      "The W control does to this tesseract exactly what moving the light source does to that cube's shadow: it shifts your 4D vantage point along the axis you can't see, and the projection reshapes continuously — parts swelling, others shrinking, connections seeming to break and reform. The tesseract itself never changes. You're only ever seeing a different shadow of the same fixed object.",
    ],
  },
  {
    id: "worldline",
    tag: "physics",
    short: "The complete path an object traces through space and time, not just where it is right now.",
    full: [
      "In relativity, \"where something is\" is only half the story. A worldline is an object's full trajectory through spacetime: its three spatial coordinates plus its position in time, folded together into a single four-dimensional curve. A ball sitting motionless on a table still has a worldline — a straight line running purely through time. A ball rolling has a worldline that tilts through space as it advances through time.",
      "This is standard, working physics: exactly the tool used in every spacetime (Minkowski) diagram in a special-relativity textbook, not an invention for this site. What is stylized here is the specific shape of the path the sphere follows — the concept of a worldline as a genuine 4D curve through spacetime is precisely how physicists describe motion.",
    ],
  },
  {
    id: "block",
    tag: "interpretation",
    short: "Zooming out reveals every moment at once — a visual for a real, unresolved debate in physics.",
    full: [
      "Special relativity shows that observers moving relative to one another disagree about which distant events happen \"at the same time.\" There is no single, universally agreed \"now\" sweeping forward for everyone — that's the relativity of simultaneity, and it is experimentally confirmed, mathematically uncontroversial physics.",
      "What's debated is what it implies philosophically. One position — eternalism, often called the \"block universe\" view — holds that since no privileged present moment exists, past, present and future are all equally real: a single fixed four-dimensional block, where \"now\" is just wherever you happen to be in it, the way \"here\" is just wherever you happen to be in space. Many physicists find this the most natural reading of the mathematics.",
      "But it is not the only defensible position. Presentism — only the present is real, the future genuinely open — has serious philosophical defenders too, and the question remains open. What you're seeing here dramatizes the eternalist reading. It is a real interpretation taken seriously by physicists and philosophers, not proof that the past and future literally coexist somewhere reachable.",
    ],
  },
  {
    id: "approach",
    tag: "physics",
    short: "General relativity: gravity isn't a force pulling you down — it's the curvature of spacetime itself.",
    full: [
      "Einstein's general relativity replaced Newton's picture of gravity as a force with something stranger: mass and energy curve the four-dimensional fabric of spacetime around them, and objects simply follow the straightest possible path through that curved geometry — a \"geodesic.\" What looks like an apple being pulled toward the Earth is really the apple moving in a straight line through spacetime that eyes accustomed to flat space read as a curve.",
      "A black hole is what remains when enough mass collapses into a small enough region that this curvature becomes extreme. Two of its effects are directly measured, not speculative: gravitational time dilation (clocks run slower deeper in a gravity well — confirmed by comparing atomic clocks at different altitudes, and something GPS satellites correct for daily) and gravitational lensing (massive objects bend light passing near them, first confirmed in the 1919 solar eclipse expedition and now used routinely to image galaxy clusters — and, in 2019, an actual black hole's silhouette).",
    ],
  },
  {
    id: "horizon",
    tag: "physics",
    short: "The point of no return: past this boundary, not even light can escape.",
    full: [
      "A black hole's event horizon sits at the Schwarzschild radius, rₛ = 2GM/c² — the distance from the center at which escape velocity equals the speed of light. Closer than that, no signal, sent by any means whatsoever, can climb back out; general relativity says every possible future path for anything inside leads only further in.",
      "Nobody has observed what happens inside a horizon, and nobody can, even in principle — no signal from inside can ever reach an outside observer. The rings of temporal lines and the loss of orientation shown as you cross here are a deliberate artistic visualization of \"spacetime becoming extremely curved,\" not a claim about what actually happens beyond the horizon. That part is, honestly, unknown.",
    ],
  },
  {
    id: "windows",
    tag: "artistic",
    short: "If every moment is equally real, then — in principle — so is looking sideways into any of them.",
    full: [
      "This scene takes the block-universe idea from earlier and pushes it into a thought experiment: if past and future are just as real as the present, what would it feel like to look sideways into different moments instead of only living through them in order? Physics doesn't let you actually do this — you can't turn your head and see next Tuesday.",
      "It's a way of making an abstract philosophical claim about the structure of time viscerally intuitive: each window is a moment that, under eternalism, doesn't stop existing just because you aren't currently in it.",
    ],
  },
];

export function explanationFor(sceneId: string): SceneExplanation | undefined {
  return SCENE_EXPLANATIONS.find((e) => e.id === sceneId);
}

export interface GuideSection {
  heading: string;
  body: string[];
}

/**
 * The primer: the single clarification most pop-science treatments of
 * "the fourth dimension" blur past. Reachable any time via the GUIDE
 * button, independent of scroll position.
 */
export const GUIDE_INTRO: GuideSection = {
  heading: "Two different \"fourth dimensions\"",
  body: [
    "Almost every confusion about \"the fourth dimension\" comes from a single blurred distinction. This experience deliberately explores both halves of it, one at a time.",
    "The first is a literal fourth spatial dimension — a fourth direction of extent, at right angles to length, width and height, the way width is at right angles to length. This is perfectly well-defined mathematics: four-dimensional Euclidean space, and objects living in it like the tesseract, are exactly as rigorous as three-dimensional geometry. As far as anyone can currently tell, our physical universe doesn't have one of these — it's explored here purely as geometry, in THE OBJECT.",
    "The second is time, as used in Einstein's relativity. Physicists do call time \"the fourth dimension\" — but not because it's a fourth spatial direction. In Minkowski spacetime, an event is located by four numbers (x, y, z, t), which does make time a coordinate alongside space. Crucially, though, it enters the geometry with the opposite algebraic sign: the spacetime interval is ds² = -c²dt² + dx² + dy² + dz² (or the reverse-sign convention, -+++ vs +---). That minus sign is not a technicality — it's the entire reason cause always precedes effect, why nothing can outrun light, and why time feels so unlike walking north instead of east. Time is a dimension. It is not a spatial one.",
    "TEMPORAL NAVIGATION, WORLDLINE, THE BLOCK, and the black-hole scenes explore this second sense — time as a navigable coordinate of spacetime. THE OBJECT explores the first. Conflating them is the most common mistake in casual explanations of \"4D\"; keeping them separate is the actual point of this site.",
  ],
};

export const GUIDE_OUTRO: GuideSection = {
  heading: "What's real, what's interpretation, what's art",
  body: [
    "Every claim in this experience falls into one of four buckets, and the HUD and this guide try to always say which: a mathematical fact (true by definition, like the tesseract's structure), confirmed physics (measured, like gravitational time dilation), an open interpretation (a serious position in an unresolved debate, like eternalism), or an artistic visualization (chosen because it looks and feels right, with no claim to accuracy, like the exact shape of a worldline's curve).",
    "The source code carries the same labels — see lib/physics/spacetime.ts and lib/physics/tesseract.ts if you want the equations behind any of it.",
  ],
};

export const GLOSSARY: { term: string; def: string }[] = [
  { term: "Worldline", def: "An object's complete path through spacetime — its position in space at every instant of time, taken together as one 4D curve." },
  { term: "Minkowski spacetime", def: "The 4D geometric model special relativity uses, combining 3 space coordinates and 1 time coordinate with a metric where time enters with the opposite sign from space." },
  { term: "Event horizon", def: "The boundary around a black hole beyond which escape, even for light, is impossible." },
  { term: "Schwarzschild radius", def: "rₛ = 2GM/c² — the radius of the event horizon for a non-rotating black hole of mass M." },
  { term: "Gravitational time dilation", def: "Clocks run measurably slower in stronger gravity (closer to a mass). Confirmed experimentally; corrected for daily in GPS." },
  { term: "Gravitational lensing", def: "Mass bends the path of light passing near it, distorting the apparent position of objects behind it. First confirmed in 1919." },
  { term: "Eternalism / block universe", def: "The interpretation that past, present and future are all equally real, motivated by relativity's lack of a universal \"now.\" A philosophical position, not a proven physical fact." },
  { term: "Presentism", def: "The competing interpretation: only the present moment is real, and the future is genuinely open. Still defended seriously in philosophy of physics." },
  { term: "Tesseract / 8-cell", def: "The four-dimensional analogue of a cube: 16 vertices, 32 edges, 24 square faces, 8 cubic cells." },
];
