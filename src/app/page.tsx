import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  Layers3,
  MousePointer2,
  MoveUpRight,
  Sparkles,
  SquareDashedMousePointer,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { ShotArtwork } from "@/components/shot-artwork";
import { initialProject, layouts, palettes } from "@/lib/project";

export default function Home() {
  return (
    <div className="home">
      <nav className="home-nav">
        <Brand />
        <div className="home-nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="#starting-points">
            The collection <span>03</span>
          </a>
        </div>
        <Link className="button button-ink" href="/studio">
          Open the studio <ArrowUpRight size={15} />
        </Link>
      </nav>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" /> A LITTLE STUDIO FOR YOUR NEXT BIG
              THING
            </div>
            <h1>
              Good apps deserve
              <br />a <em>great entrance.</em>
              <svg
                className="hero-spark"
                width="54"
                height="60"
                viewBox="0 0 54 60"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m27 2-3 22L6 11l14 18L1 33l21 5-8 18 15-14 12 17-4-23 16-8-22 1L27 2Z"
                  fill="currentColor"
                />
              </svg>
            </h1>
            <p>
              Give your app its main character moment.
              <br />
              Create a beautiful screenshot story, from the
              <br className="desktop-break" /> first frame to the final
              download.
            </p>
            <div className="hero-actions">
              <Link className="button button-orange" href="/studio">
                Make something worth a look <ArrowUpRight size={17} />
              </Link>
              <span>No sign-up. All yours.</span>
            </div>
            <div className="hero-note">
              <span className="note-line" />
              <span>
                Made for the makers.
                <br />
                <strong>Indie spirit. Studio-quality screenshots.</strong>
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-topline">
              <span>THE SUNDAY COLLECTION</span>
              <span>VOL. 001 ↗</span>
            </div>
            <div
              className="hero-art-grid"
              aria-label="Example app store screenshot collection"
            >
              <div className="hero-shot hero-shot-one">
                <ShotArtwork shot={initialProject.shots[0]} />
              </div>
              <div className="hero-shot hero-shot-two">
                <ShotArtwork shot={initialProject.shots[1]} />
              </div>
              <div className="hero-shot hero-shot-three">
                <ShotArtwork
                  shot={{ ...initialProject.shots[2], ...palettes[4] }}
                />
              </div>
            </div>
            <div className="art-sticker">
              <span>MADE WITH</span>
              <strong>
                a little
                <br />
                <em>main character</em>
                <br />
                energy.
              </strong>
              <Sparkles size={20} />
            </div>
            <div className="floating-cursor">
              <MousePointer2 size={22} fill="#ed6845" />
              <span>You, but with a design studio.</span>
            </div>
            <div className="art-bottomline">
              <span>YOUR APP. BEAUTIFULLY INTRODUCED.</span>
              <span>01 — 04</span>
            </div>
          </div>
        </section>
        <div className="proof-strip">
          <span>Less fiddling. More launching.</span>
          <div>
            <Check size={14} /> App Store & Google Play
          </div>
          <div>
            <Check size={14} /> Full-resolution exports
          </div>
          <div>
            <Check size={14} /> Your files stay yours
          </div>
          <a href="#how-it-works" aria-label="See how it works">
            <ArrowDown size={18} />
          </a>
        </div>
        <section id="how-it-works" className="how-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">FROM RAW SCREEN TO SHOWSTOPPER</span>
              <h2>
                Your story, <em>in three acts.</em>
              </h2>
            </div>
            <p>
              You’ve done the hard part: building your app.
              <br />
              Let’s make showing it off the easy part.
            </p>
          </div>
          <div className="steps">
            <article>
              <span className="step-number">01 /</span>
              <SquareDashedMousePointer size={27} strokeWidth={1.3} />
              <h3>Find your starting point.</h3>
              <p>
                Choose a considered layout. Give it your colors, your character,
                your own point of view.
              </p>
            </article>
            <article>
              <span className="step-number">02 /</span>
              <Layers3 size={27} strokeWidth={1.3} />
              <h3>Make every frame count.</h3>
              <p>
                Drop in your app screens. Write a few good words. Shape a story
                worth swiping through.
              </p>
            </article>
            <article>
              <span className="step-number">03 /</span>
              <MoveUpRight size={27} strokeWidth={1.3} />
              <h3>Take your bow.</h3>
              <p>
                Export a frame or the whole collection. Crisp images, ready for
                your next launch.
              </p>
            </article>
          </div>
        </section>
        <section id="starting-points" className="collection-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A HEAD START, WITH PERSONALITY</span>
              <h2>
                A starting point.
                <br />
                <em>Never a finished opinion.</em>
              </h2>
            </div>
            <Link href="/studio" className="text-link">
              Find your look <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="collection-grid">
            {layouts
              .filter((layout) => layout.id !== "blank")
              .map((layout, i) => (
                <Link
                  href={`/studio?style=${layout.id}`}
                  className="collection-card"
                  key={layout.id}
                >
                  <div className={`collection-art collection-art-${i}`}>
                    <span className="collection-type">
                      {
                        [
                          "SLOW & CONSIDERED",
                          "CLEAR & CONFIDENT",
                          "LOUD & LOVELY",
                        ][i]
                      }
                    </span>
                    <div className="collection-pair">
                      <ShotArtwork
                        shot={{
                          ...initialProject.shots[0],
                          ...palettes[i === 2 ? 2 : i],
                          layout: layout.id,
                        }}
                      />
                      <ShotArtwork
                        shot={{
                          ...initialProject.shots[1],
                          ...palettes[i === 2 ? 4 : i + 1],
                          layout: layout.id,
                        }}
                      />
                    </div>
                  </div>
                  <div className="collection-caption">
                    <div>
                      <h3>{layout.name}</h3>
                      <p>{layout.description}</p>
                    </div>
                    <span>
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </Link>
              ))}
          </div>
        </section>
        <section className="closing">
          <span className="eyebrow">THE NEXT GREAT LAUNCH IS YOURS</span>
          <h2>
            Let’s make them
            <br />
            <em>stop scrolling.</em>
          </h2>
          <Link href="/studio" className="button button-orange">
            Meet your new studio <ArrowRight size={18} />
          </Link>
          <span className="closing-note">
            <CheckCheck size={14} /> Free to create. Free to export.
          </span>
        </section>
      </main>
      <footer className="home-footer">
        <Brand />
        <span>A little craft goes a long way.</span>
        <Link href="/studio">
          See you in the studio <ArrowUpRight size={14} />
        </Link>
      </footer>
    </div>
  );
}
