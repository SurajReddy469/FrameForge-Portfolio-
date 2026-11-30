import {
  AudioLines,
  ArrowUpRight,
  BatteryCharging,
  Bluetooth,
  Boxes,
  Layers3,
  Waves,
  Zap,
} from "lucide-react";
import { SectionLabel } from "./ui";

export function Features() {
  return (
    <section className="section-block shell features" id="features">
      <div className="section-head">
        <div>
          <SectionLabel>Product features</SectionLabel>
          <h2>
            Engineered for immersion<span>.</span>
          </h2>
        </div>
        <a className="text-link" href="#specifications">
          View specifications <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="feature-pair">
        <article className="feature-card noise-card">
          <img
            src="/images/detail.webp"
            width={768}
            height={460}
            loading="lazy"
            alt="Close-up of the X1 Pro ear cushion and machined hinge"
          />
          <div className="feature-shade" />
          <div className="feature-content">
            <div className="line-icon">
              <AudioLines size={21} />
            </div>
            <h3>Adaptive noise cancellation</h3>
            <p>
              Quiet that adjusts to your surroundings, from the morning commute
              to your last track.
            </p>
          </div>
        </article>
        <article className="feature-card battery-card">
          <div className="battery-art" aria-hidden="true">
            {Array.from({ length: 24 }, (_, n) => (
              <i key={n} style={{ opacity: 0.16 + n * 0.032 }} />
            ))}
          </div>
          <div className="feature-content">
            <div className="line-icon">
              <BatteryCharging size={21} />
            </div>
            <div className="battery-stat">
              60<span>h</span>
            </div>
            <h3>Music for days</h3>
            <p>Up to 60 hours of wireless listening on a single charge.</p>
          </div>
        </article>
      </div>
      <div className="feature-index">
        {[
          {
            icon: Boxes,
            name: "Spatial audio",
            copy: "A layered, three-dimensional soundstage.",
          },
          {
            icon: Bluetooth,
            name: "Bluetooth 5.4",
            copy: "Switch between two paired devices.",
          },
          {
            icon: Zap,
            name: "Fast charging",
            copy: "10 minutes plugged in. 5 hours of play.",
          },
          {
            icon: Layers3,
            name: "Memory foam",
            copy: "Soft cushions shaped for longer sessions.",
          },
        ].map(({ icon: Icon, name, copy }) => (
          <article key={name}>
            <Icon size={21} strokeWidth={1.5} />
            <h3>{name}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Story() {
  return (
    <section className="story" aria-labelledby="story-title">
      <div className="story-photo">
        <img
          src="/images/lifestyle.webp"
          loading="lazy"
          width={1536}
          height={1024}
          alt="A listener wearing Midnight Black SONIQ headphones in the city"
        />
        <div className="story-overlay" />
        <div className="shell story-copy">
          <SectionLabel>The listening experience</SectionLabel>
          <h2 id="story-title">
            A little less world.
            <br />A little more music.
          </h2>
          <p>
            From a crowded platform to the final chorus, adaptive microphones
            make space for the details you came to hear.
          </p>
        </div>
      </div>
      <div className="shell craft-row">
        <div>
          <SectionLabel>Sound & craftsmanship</SectionLabel>
          <h2>Closer to the recording.</h2>
          <p>
            A finely tuned 40 mm driver gives vocals room to breathe and bass a
            clean edge. Soft memory foam seats each ear in a gentle seal, while
            a brushed-metal yoke keeps the fit balanced.
          </p>
        </div>
        <div className="craft-image">
          <img
            src="/images/detail.webp"
            loading="lazy"
            width={720}
            height={480}
            alt="Brushed aluminum and stitched cushioning on the X1 Pro"
          />
        </div>
      </div>
    </section>
  );
}
const specGroups = [
  ["Driver size", "40 mm dynamic"],
  ["Battery capacity", "800 mAh"],
  ["Playback", "Up to 60h / 45h with ANC"],
  ["Charging time", "2 hours via USB-C"],
  ["Connectivity", "Bluetooth 5.4 · multipoint · 3.5 mm"],
  ["Weight", "254 g"],
  ["Frequency range", "20 Hz–40 kHz"],
  ["In the box", "Headphones, carry case, USB-C cable, 3.5 mm cable"],
];
export function Specifications() {
  return (
    <section className="section-block specs-section" id="specifications">
      <div className="shell">
        <div className="spec-layout">
          <div>
            <SectionLabel>Technical specifications</SectionLabel>
            <h2>
              Inside the X1 Pro<span>.</span>
            </h2>
            <p className="muted">
              Fictional specifications for the SONIQ concept model.
            </p>
          </div>
          <dl className="spec-list">
            {specGroups.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="compare">
          <div className="section-head">
            <div>
              <SectionLabel>Product comparison</SectionLabel>
              <h2>
                Hear the difference<span>.</span>
              </h2>
            </div>
          </div>
          <table>
            <caption className="sr-only">
              Fictional SONIQ X1 Pro and Standard One specifications
            </caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">
                  <Waves size={16} /> SONIQ X1 Pro
                </th>
                <th scope="col">Standard One</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Noise control", "Adaptive ANC", "Passive isolation"],
                ["Wireless playback", "Up to 60 hours", "Up to 24 hours"],
                ["Spatial audio", "Built in", "Stereo only"],
                ["Bluetooth", "5.4 · multipoint", "5.0 · single device"],
                ["Fast charge", "5h in 10 min", "2h in 15 min"],
              ].map(([k, a, b]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <small className="concept-note">
            Both models and all comparison figures are fictional.
          </small>
        </div>
      </div>
    </section>
  );
}
