import { BY_ISO, y1 } from "../../lib/lpd";

const SRC = {
  tusome: "https://link.springer.com/article/10.1007/s10833-018-9325-4",
  tarl: "https://www.povertyactionlab.org/policy-insight/tailoring-instruction-students-learning-levels-increase-learning",
  vietnam: "https://openknowledge.worldbank.org/entities/publication/d8fcf1b6-c6b1-5787-8549-cd17236e1595",
  glewwe: "https://docs.iza.org/dp14315.pdf",
  smartbuys: "https://www.worldbank.org/en/news/press-release/2023/05/09/education-smart-buys-cost-effectively-supporting-teachers-and-parents-can-lead-to-significant-learning-improvements",
  curriculum: "https://www.cgdev.org/sites/default/files/1426129_file_Pritchett_Beatty_Overambitious_FINAL.pdf",
  sdi: "https://documents1.worldbank.org/curated/en/811891562864504006/pdf/Education-Service-Delivery-in-Mozambique-A-Second-Round-of-the-Service-Delivery-Indicators-Survey.pdf",
};

function Src({ href, children }: { href: string; children: string }) {
  return <a className="src" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function Lessons({ onOpen }: { onOpen: (iso: string) => void }) {
  const ken = BY_ISO["KEN"], vnm = BY_ISO["VNM"];
  return (
    <section className="sec paper" id="lessons">
      <div className="wrap">
        <h2 className="h-section">What the best do differently</h2>
        <p className="lede">Spending more is not enough. Here is what countries that get more learning for their money do, and what countries getting less should stop doing.</p>

        <div className="lesson-cols">
          <div className="lesson-col do">
            <h3><span className="mark">✓</span> Do more of this</h3>
            <ol>
              <li>
                <b>Give every teacher a structured daily lesson</b>
                <p>
                  Kenya{ken ? <> (<button type="button" className="inline-c" onClick={() => onOpen("KEN")}>+{y1(ken.gap)} years</button> above what its money predicts)</> : null} gave every early-grade class daily lesson plans, a book for each child and ongoing teacher coaching, through its own government system. Reading scores rose sharply and the share of pupils meeting national reading benchmarks nearly doubled. <Src href={SRC.tusome}>Piper et al., 2018</Src>
                </p>
              </li>
              <li>
                <b>Teach children at the level they are actually at</b>
                <p>Grouping children by what they can do, not by their grade, and starting from there produced some of the largest learning gains ever measured, at very low cost. <Src href={SRC.tarl}>J-PAL</Src></p>
              </li>
              <li>
                <b>Start early and keep parents involved</b>
                <p>
                  Viet Nam{vnm ? <> (<button type="button" className="inline-c" onClick={() => onOpen("VNM")}>+{y1(vnm.gap)} years</button>, the top of our table)</> : null} invests more in pre-school than its income would suggest, and parents hold high expectations and follow up with teachers. Researchers note part of its success is still unexplained. <Src href={SRC.vietnam}>World Bank, 2016</Src> <Src href={SRC.glewwe}>Glewwe et al., 2021</Src>
                </p>
              </li>
            </ol>
          </div>

          <div className="lesson-col stop">
            <h3><span className="mark">✕</span> Stop doing this</h3>
            <ol>
              <li>
                <b>Buying computers and tablets on their own</b>
                <p>The World Bank, UNICEF and UK panel rates hardware without a change in teaching a "bad buy": strong, repeated evidence shows it rarely raises learning. <Src href={SRC.smartbuys}>Smart Buys, 2023</Src></p>
              </li>
              <li>
                <b>Adding inputs without fixing teaching</b>
                <p>More classrooms, books or grants do little if what happens in the lesson stays the same. The same panel rates this a bad buy too. <Src href={SRC.smartbuys}>Smart Buys, 2023</Src></p>
              </li>
              <li>
                <b>Rushing an overloaded curriculum</b>
                <p>When the syllabus moves faster than children can learn, most fall behind in the first years and never catch up. Slowing down can raise learning for the same money. <Src href={SRC.curriculum}>Pritchett and Beatty, 2012</Src></p>
              </li>
              <li>
                <b>Ignoring teacher absence</b>
                <p>In Mozambique, unannounced visits found 45% of teachers absent from school. Money paid for lessons that never happened. <Src href={SRC.sdi}>World Bank SDI</Src></p>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
