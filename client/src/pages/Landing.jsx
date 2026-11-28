import { Link } from 'react-router-dom';
import ScanForm from '../components/ScanForm.jsx';

const features = [
  ['🏷️', 'Meta tag analysis', 'Title, description, canonical, Open Graph and robots tags checked against best practice.'],
  ['🧱', 'Heading structure', 'Detect missing or duplicate H1s and broken heading hierarchy instantly.'],
  ['🔗', 'Link audit', 'Count internal, external and empty links to spot weak linking.'],
  ['🖼️', 'Image checks', 'Find images missing alt text that hurt accessibility and rankings.'],
  ['📊', 'Visual reports', 'Score rings and charts that make every issue easy to understand.'],
  ['🕑', 'Scan history', 'Every scan is saved so you can track improvements over time.'],
];

const steps = [
  ['1', 'Enter a URL', 'Paste any public web page into the scanner.'],
  ['2', 'We analyze it', 'Our engine fetches the page and runs 15+ SEO checks.'],
  ['3', 'Fix and improve', 'Follow the prioritized issues and watch your score rise.'],
];

export default function Landing() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="pill">Automated SEO testing</span>
          <h1>Find and fix SEO issues <span className="grad">in seconds</span></h1>
          <p className="lead">Analyze meta tags, headings, links and more. Get an instant score and a clear action list for any web page.</p>
          <ScanForm big />
          <p className="muted small">Free to use · No signup required</p>
        </div>
      </section>

      <section className="container stats-strip">
        {[['15+', 'SEO checks'], ['< 5s', 'Average scan'], ['100', 'Point score'], ['24/7', 'Always available']].map(([n, l]) => (
          <div key={l}><strong>{n}</strong><span>{l}</span></div>
        ))}
      </section>

      <section id="features" className="container section">
        <h2 className="center">Everything you need for a healthy page</h2>
        <p className="center muted sub">A complete on-page audit without the complexity.</p>
        <div className="grid grid-3">
          {features.map(([i, t, d]) => (
            <div className="card feature" key={t}><div className="icon">{i}</div><h3>{t}</h3><p className="muted">{d}</p></div>
          ))}
        </div>
      </section>

      <section id="how" className="section alt">
        <div className="container">
          <h2 className="center">How it works</h2>
          <div className="grid grid-3 mt">
            {steps.map(([n, t, d]) => (
              <div className="step" key={n}><span className="num">{n}</span><h3>{t}</h3><p className="muted">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="cta">
          <h2>Ready to improve your rankings?</h2>
          <p>Run your first scan and see exactly what to fix.</p>
          <Link to="/dashboard" className="btn btn-light">Open dashboard</Link>
        </div>
      </section>
    </>
  );
}
