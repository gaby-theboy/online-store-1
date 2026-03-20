import { Link } from 'react-router-dom';
import './OurStory.css';

const milestones = [
  { year: '2012', title: 'The Beginning', desc: 'Founded in a small apartment in Kigali, Rwanda. Two friends with a shared obsession for quality goods and a vision to bring premium products to East Africa.' },
  { year: '2015', title: 'First Collection', desc: 'Launched our first curated collection of 12 products. Sold out in 3 days. We knew we were onto something real.' },
  { year: '2018', title: 'Going Digital', desc: 'Moved fully online and reached customers across Rwanda, Uganda, and Kenya. Our community grew to over 10,000 loyal shoppers.' },
  { year: '2021', title: 'Global Sourcing', desc: 'Partnered with artisan makers and premium suppliers across Europe, Japan, and East Africa to bring world-class products home.' },
  { year: '2024', title: 'Today', desc: 'Serving thousands of customers with a carefully curated selection of premium goods. Every product still chosen by hand, with the same care as day one.' },
];

const values = [
  {
    icon: '✦',
    title: 'Curation Over Quantity',
    desc: 'We never chase volume. Every product on our store is chosen deliberately — for its quality, its craft, and the story behind it.',
  },
  {
    icon: '◈',
    title: 'Radical Transparency',
    desc: 'We tell you exactly where products come from, what they cost to make, and why we price them the way we do. No hidden margins.',
  },
  {
    icon: '❋',
    title: 'People First',
    desc: 'From the artisans who make our products to the customers who buy them — every decision we make starts with people, not profit.',
  },
  {
    icon: '◎',
    title: 'Built to Last',
    desc: 'We only sell things we would buy ourselves. Things that age well, wear well, and mean something. Not fast fashion. Not disposable.',
  },
];

const team = [
  {
    initials: 'GI',
    name: 'Gaby Ibyishaka',
    role: 'Co-Founder & CEO',
    bio: 'Obsessed with quality since childhood. Spent years sourcing products across three continents before building Nallon.',
  },
  {
    initials: 'AM',
    name: 'Amina Muhoza',
    role: 'Co-Founder & Head of Curation',
    bio: 'Former fashion buyer with a sharp eye for detail. Every product you see has passed through her hands first.',
  },
  {
    initials: 'EK',
    name: 'Eric Kayitare',
    role: 'Head of Operations',
    bio: 'Keeps everything moving. From supplier relationships to last-mile delivery — Eric makes sure promises are kept.',
  },
];

export default function OurStory() {
  return (
    <main className="story-root">
      <section className="story-hero">
        <div className="story-hero-glow" />
        <div className="story-hero-inner">
          <p className="story-eyebrow">Our Story</p>
          <h1 className="story-title">
            Built on the belief that
            <br />
            <em>quality is not a luxury</em>
          </h1>
          <p className="story-lead">
            We started Nallon because we were tired of settling. Tired of products that broke after a month,
            brands that did not care, and a market that treated East Africa as an afterthought.
            So we built something different.
          </p>
        </div>
        <div className="story-hero-stats">
          {[
            ['2012', 'Founded'],
            ['12+', 'Years of Curation'],
            ['340+', 'Artisan Partners'],
            ['50k+', 'Happy Customers'],
          ].map(([num, label]) => (
            <div className="story-stat" key={label}>
              <span className="story-stat-num">{num}</span>
              <span className="story-stat-label">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="story-mission">
        <div className="story-mission-inner">
          <div className="story-mission-text">
            <p className="story-eyebrow">Our Mission</p>
            <h2>To make the world&apos;s best products accessible to everyone in East Africa</h2>
            <p>
              We believe that where you live should not determine the quality of what you can buy.
              Premium goods should not be reserved for people in New York or Tokyo.
              A customer in Kigali deserves the same quality as anyone anywhere in the world.
            </p>
            <p>
              That is why we spend months sourcing each product. Why we visit factories.
              Why we test everything ourselves before listing it.
              And why we stand behind every single thing we sell with a no-questions return policy.
            </p>
          </div>
          <div className="story-mission-card">
            <div className="mission-quote">
              <span className="mission-quote-mark">"</span>
              <p>
                We do not sell products. We curate a standard of living.
                One carefully chosen object at a time.
              </p>
              <footer>— Gaby Ibyishaka, Co-Founder</footer>
            </div>
          </div>
        </div>
      </section>

      <section className="story-timeline-section">
        <div className="story-section-header">
          <p className="story-eyebrow">How We Got Here</p>
          <h2>The journey so far</h2>
        </div>
        <div className="story-timeline">
          {milestones.map((m, i) => (
            <div className="timeline-item" key={m.year}>
              <div className="timeline-year">{m.year}</div>
              <div className="timeline-connector">
                <div className="timeline-dot" />
                {i < milestones.length - 1 && <div className="timeline-line" />}
              </div>
              <div className="timeline-content">
                <h3>{m.title}</h3>
                <p>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="story-values-section">
        <div className="story-section-header">
          <p className="story-eyebrow">What We Stand For</p>
          <h2>Our values</h2>
        </div>
        <div className="story-values-grid">
          {values.map((v) => (
            <div className="value-card" key={v.title}>
              <div className="value-icon">{v.icon}</div>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="story-team-section">
        <div className="story-section-header">
          <p className="story-eyebrow">The People Behind It</p>
          <h2>Meet the team</h2>
        </div>
        <div className="story-team-grid">
          {team.map((member) => (
            <div className="team-card" key={member.name}>
              <div className="team-avatar">{member.initials}</div>
              <div className="team-info">
                <h3>{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-bio">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="story-cta">
        <div className="story-cta-inner">
          <p className="story-eyebrow">Ready to explore?</p>
          <h2>
            Every product has a story.
            <br />
            Find yours.
          </h2>
          <div className="story-cta-btns">
            <Link to="/products" className="cta-btn-primary">Shop the Collection</Link>
            <Link to="/contact" className="cta-btn-ghost">Get in Touch</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
