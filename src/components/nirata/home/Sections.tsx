import { Link } from "@tanstack/react-router";
import { BuyPlaceholder } from "../BuyPlaceholder";
import { PLANS, WINDOWS } from "@/lib/nirata-offer";

type ShotProps = { name: string; alt: string; w: number; h: number; phone: [number, number] };

/** A screen of the app. Phones get the part that matters, large enough to read. */
const Shot = ({ name, alt, w, h, phone }: ShotProps) => (
  <picture>
    <source
      media="(max-width: 699px)"
      srcSet={`/assets/home/app/${name}-p.webp`}
      width={phone[0]}
      height={phone[1]}
    />
    <img
      className="nx-shot"
      src={`/assets/home/app/${name}.webp`}
      srcSet={`/assets/home/app/${name}-s.webp 900w, /assets/home/app/${name}.webp 2000w`}
      sizes="(min-width: 1024px) 62vw, 94vw"
      width={w}
      height={h}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  </picture>
);

export function WhenYouSlip() {
  return (
    <section className="nx-slip">
      <div className="nx-wrap">
        <h2>You&apos;ll open it anyway. Everyone does.</h2>
        <div className="nx-slip-grid">
          <Shot
            name="blocked"
            w={2000}
            h={1125}
            phone={[1260, 1000]}
            alt="The page Nirata shows in place of instagram.com: it is blocked, what you are working on, and the time left"
          />
          <div>
            <p className="nx-lead">
              In place of the site you find what you said you were doing, how long is left, and a
              button that takes you back.
            </p>
            <dl className="nx-facts">
              <div>
                <dt>Strict</dt>
                <dd>
                  You can add blocks during a session. You can&apos;t take any away until it ends.
                </dd>
              </div>
              <div>
                <dt>A promise to yourself</dt>
                <dd>Lock a single rule for anything from thirty minutes to thirty days.</dd>
              </div>
              <div>
                <dt>The emergency exit</dt>
                <dd>
                  It&apos;s always there. It makes you wait one minute, and then everything opens.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

const KEPT = [
  [
    "Stays on your laptop",
    "Which app or site was in front, and for how long. Your sessions, your tasks, and how often something was blocked.",
  ],
  [
    "Never written down",
    "What you type, your clipboard, pictures of your screen, messages, searches, page contents and passwords.",
  ],
  [
    "Sent to us",
    "Your email address, the times you sign in, and the version you use. Your settings and blocklists, only if you turn sync on.",
  ],
] as const;

export function YourWeek() {
  return (
    <section className="nx-week">
      <div className="nx-wrap">
        <div className="nx-week-head">
          <h2>You can see your week. We can&apos;t.</h2>
          <p className="nx-lead">
            Nirata watches which app is in front, so it owes you the whole list of what it writes
            down.
          </p>
        </div>
        <Shot
          name="history"
          w={2000}
          h={1237}
          phone={[810, 960]}
          alt="The History page in Nirata with screen time and focused time, filled with made-up use"
        />
        <dl className="nx-kept">
          {KEPT.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Price() {
  const student = PLANS.find((p) => p.id === "student")!;
  const parent = PLANS.find((p) => p.id === "parent")!;
  return (
    <section className="nx-price" id="pricing">
      <div className="nx-wrap nx-price-grid">
        <div>
          <h2>
            <span>₹{student.price}</span> for a whole year.
          </h2>
          <p className="nx-lead">
            You pay once. Nothing renews by itself, and when the year is over you decide again.
          </p>
          <BuyPlaceholder />
        </div>
        <ul>
          <li>Sessions, schedules, profiles and tasks</li>
          <li>Blocking for sites, apps and parts of sites</li>
          <li>Strict, and promises up to 30 days</li>
          <li>Eight worlds, 17 sounds to mix, and your own music</li>
          <li>Your screen time and focused time, kept on your laptop</li>
        </ul>
      </div>
      <div className="nx-wrap nx-later" id="parents">
        <h3>For parents, coming later</h3>
        <p>
          A parent will be able to look after a child&apos;s laptop from their own phone: daily
          limits, answering a request to open an app, and a report every week. It isn&apos;t in the
          version you can download today. We plan to ask ₹{parent.price} a year for it.
        </p>
        <Link to="/waitlist">Tell me when it&apos;s ready</Link>
      </div>
    </section>
  );
}

/** The day is over. The same place at night, with the burner lit. Every Nirata page ends here. */
export function Night({ invite }: { invite: boolean }) {
  const ready = WINDOWS.url !== "";
  return (
    <div className={`nx-night${invite ? "" : " is-short"}`}>
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet="/assets/home/climb/night-t.webp" />
        <img className="nx-night-sky" src="/assets/home/climb/night-w.webp" alt="" loading="lazy" />
      </picture>
      <span className="nx-night-balloon" aria-hidden>
        <img
          src="/assets/home/climb/night-balloon.webp"
          alt=""
          width={691}
          height={960}
          loading="lazy"
        />
      </span>
      <div className="nx-wrap nx-night-text">
        <h2>{invite ? "Ready when you are." : "Immerse yourself in what matters."}</h2>
        {invite && (
          <>
            <p>For 64-bit Windows 10 and 11. A Linux version is being built.</p>
            <div className="nx-actions">
              {ready ? (
                <a className="nx-btn" href={WINDOWS.url} download>
                  Download for Windows
                </a>
              ) : (
                <Link className="nx-btn" to="/download">
                  Download for Windows
                </Link>
              )}
              <Link className="nx-link" to="/waitlist">
                Join the waiting list
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
