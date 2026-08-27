import type { Metadata } from "next";
import { SiteNav } from "@/components/archaeology/SiteNav";
import { Hero } from "@/components/archaeology/Hero";
import { Section } from "@/components/archaeology/Section";
import { Reveal } from "@/components/archaeology/Reveal";
import { StratigraphyTimeline } from "@/components/archaeology/StratigraphyTimeline";
import { Methods } from "@/components/archaeology/Methods";
import { Discoveries } from "@/components/archaeology/Discoveries";
import { Subfields } from "@/components/archaeology/Subfields";
import { Technology } from "@/components/archaeology/Technology";
import { Ethics } from "@/components/archaeology/Ethics";
import { Glossary } from "@/components/archaeology/Glossary";

export const metadata: Metadata = {
  title: "Archaeology — A Field Guide",
};

const DISTINCTIONS = [
  {
    not: "Not treasure hunting",
    body: "An artifact with no record of where and how it was found has lost most of what made it scientifically valuable — see \"Context is the actual find\" further down. The object surviving is not the point; what it can tell you about the people who made it is.",
  },
  {
    not: "Not paleontology",
    body: "Paleontology studies the fossil record of ancient life in general — dinosaurs, trilobites, early plants. Archaeology studies people specifically, through what they made and left behind, and overlaps with paleontology only at its very edge: the fossil and stone-tool record of early hominins.",
  },
  {
    not: "Not quite history",
    body: "History reconstructs the past primarily from written records. Archaeology doesn't need writing to work — it covers the roughly 97% of the human story that happened before anyone wrote anything down — and even where texts exist, material evidence routinely corrects, complicates, or fills in what the documents leave out or get wrong.",
  },
];

export default function ArqueologiaPage() {
  return (
    <main className="min-h-screen">
      <SiteNav />
      <Hero />

      <Section
        id="intro"
        index="01"
        kicker="Definition"
        title="What archaeology actually is"
        intro={
          <>
            From the Greek <em>arkhaios</em> (&ldquo;ancient&rdquo;) and{" "}
            <em>logia</em> (&ldquo;study of&rdquo;): the systematic study of
            the human past through material remains — buildings, tools,
            bones, seeds, refuse, and the layered ground they&rsquo;re
            buried in. Three things it&rsquo;s routinely mistaken for, and
            isn&rsquo;t:
          </>
        }
      >
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {DISTINCTIONS.map((d, i) => (
            <Reveal key={d.not} delay={i * 0.08}>
              <h3 className="font-[family-name:var(--font-fraunces)] text-lg text-[#8a5a3f] italic">{d.not}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#2b241c]/75">{d.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section
        id="strata"
        index="02"
        kicker="Periodization"
        title="Reading the ground like a calendar"
        intro="Undisturbed soil is deposited in order — lower is older. This is the Law of Superposition, the single most basic principle of excavation, and it happens to line up neatly with the broad periods archaeologists use to talk about the deep past. Click a layer."
      >
        <StratigraphyTimeline />
      </Section>

      <Section
        id="methods"
        index="03"
        kicker="Chronometry"
        title="How something gets an actual date"
        intro="Stratigraphy tells you the order. These methods put a number on it — each suited to a different kind of material and a different span of time."
      >
        <Methods />
      </Section>

      <Section
        id="discoveries"
        index="04"
        kicker="Case studies"
        title="Eight finds that changed what we know"
        intro="Chosen not for spectacle but for what each one overturned or made possible — from a monument older than farming to a bronze machine nothing else from antiquity comes close to matching."
      >
        <Discoveries />
      </Section>

      <Section
        id="subfields"
        index="05"
        kicker="Specialization"
        title="Archaeology isn't one field"
        intro="A modern excavation is a team of specialists, each reading a different kind of evidence from the same ground."
      >
        <Subfields />
      </Section>

      <Section
        id="technology"
        index="06"
        kicker="Instruments"
        title="What changed the field in the last 20 years"
        intro="None of this replaces excavation. It changes what you know before you dig, and what a single fragment can tell you after."
      >
        <Technology />
      </Section>

      <Section
        id="ethics"
        index="07"
        kicker="Responsibility"
        title="What the past is owed"
        intro="Digging up someone's ancestors is not ethically neutral just because it's done carefully. These are live, unresolved questions, not settled history."
      >
        <Ethics />
      </Section>

      <Section id="glossary" index="08" kicker="Reference" title="Glossary">
        <Glossary />
      </Section>

      <footer className="border-t border-[#3a2f22]/10 px-6 py-14 text-center">
        <p className="font-mono text-[10px] tracking-[0.3em] text-[#2b241c]/40 uppercase">
          A field guide, not a substitute for the field
        </p>
      </footer>
    </main>
  );
}
