import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is this the real election?",
    a: "No. NaijaVotes is a simulation of the 2027 general election. Nothing you do here is sent to INEC or counts toward any official result.",
  },
  {
    q: "Why do I need to do a test verification?",
    a: "It's a test, not a real check of your voter's card. Didit runs in sandbox mode and nothing is matched against INEC records. It keeps the simulation to one person, one vote, and tells us your state, so you get the right governorship ballot.",
  },
  {
    q: "What do you keep from the test verification?",
    a: "Your verification status, your state, and a one-way fingerprint of your VIN or ID number, so the same card can't be used twice. We don't store photos of your card or your face.",
  },
  {
    q: "Which races can I vote in?",
    a: "The presidential race, plus the governorship race in your state if it's on the 2027 calendar. Anambra, Bayelsa, Edo, Ekiti, Imo, Kogi, Ondo and Osun hold governorship elections off-cycle, so voters there only see the presidential ballot.",
  },
  {
    q: "Can I change my vote?",
    a: "No. Like a real ballot, once it's in the box it stays there. Take your time before you submit.",
  },
  {
    q: "Where do the candidates come from?",
    a: "INEC's final lists of candidates for 2027: 18 presidential tickets and every governorship ticket in the 28 states voting on the main calendar. Photos come from Wikipedia where one exists.",
  },
  {
    q: "Is my vote secret?",
    a: "Yes. Tallies only count votes per candidate. Nobody, including us, can browse who you voted for.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="container-page scroll-mt-24 border-t py-20 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <h2 className="text-4xl font-extralight leading-[1.02] tracking-[-0.035em] sm:text-5xl">
          Questions,
          <br />
          answered.
        </h2>
        <Accordion type="single" collapsible className="border-t">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="py-6 text-lg font-medium tracking-tight hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="max-w-xl pb-6 text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
