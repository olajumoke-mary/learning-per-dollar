import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { scrollToId } from "../lib/lpd";
import { Explore, Hero, Nav, Numbers, Rail } from "../components/lpd/Top";
import { ReportCard } from "../components/lpd/Report";
import { Compare, Footer, How, Rankings } from "../components/lpd/Lower";
import { Lessons } from "../components/lpd/Lessons";
import { BY_ISO } from "../lib/lpd";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [country, setCountry] = useState("IDN");
  const [pair, setPairState] = useState<[string, string]>(["SWZ", "VNM"]);

  const open = (iso: string) => {
    if (!BY_ISO[iso]) return;
    setCountry(iso);
    setTimeout(() => scrollToId("report"), 0);
  };
  const compare = (a: string, b: string) => {
    setPairState([a, b]);
    setTimeout(() => scrollToId("compare"), 0);
  };

  return (
    <div>
      <Nav />
      <main>
        <Hero onFind={open} />
        <Rail />
        <Numbers />
        <Explore selected={country} onSelect={open} />
        <ReportCard iso={country} onPick={open} onCompare={compare} />
        <Compare a={pair[0]} b={pair[1]} setPair={(a, b) => setPairState([a, b])} onOpen={open} />
        <Lessons onOpen={open} />
        <Rankings onOpen={open} />
        <How />
      </main>
      <Footer onFind={() => { scrollToId("top"); setTimeout(() => document.getElementById("hero-find")?.focus(), 500); }} />
    </div>
  );
}
