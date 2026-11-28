import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../api';
import ScoreRing from '../components/ScoreRing.jsx';

const COLORS = { pass: '#16a34a', warn: '#f59e0b', fail: '#dc2626' };
const LABEL = { pass: 'Passed', warn: 'Warning', fail: 'Failed' };

export default function Report() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/scans/' + id).then((r) => setScan(r.data)).catch(() => setError('Report not found'));
  }, [id]);

  if (error) return <div className="container section"><p className="error">{error}</p><Link to="/dashboard">Back to dashboard</Link></div>;
  if (!scan) return <div className="container section"><p className="muted">Loading report…</p></div>;

  const counts = ['pass', 'warn', 'fail'].map((k) => ({ name: LABEL[k], key: k, value: scan.checks.filter((c) => c.status === k).length }));
  const hData = [1, 2, 3, 4, 5, 6].map((n) => ({ name: 'H' + n, count: scan.headings['h' + n] }));
  const linkData = [
    { name: 'Internal', value: scan.links.internal, color: '#4f46e5' },
    { name: 'External', value: scan.links.external, color: '#06b6d4' },
    { name: 'Empty', value: scan.links.empty, color: '#dc2626' },
  ].filter((d) => d.value > 0);
  const order = { fail: 0, warn: 1, pass: 2 };
  const sorted = [...scan.checks].sort((a, b) => order[a.status] - order[b.status]);

  return (
    <div className="container section">
      <Link to="/dashboard" className="muted">← Back to dashboard</Link>

      <div className="card report-head mt">
        <ScoreRing score={scan.score} />
        <div className="grow">
          <h1 className="page-title url-break">{scan.finalUrl}</h1>
          <p className="muted">Scanned {new Date(scan.createdAt).toLocaleString()} · HTTP {scan.statusCode} · {scan.loadTimeMs} ms</p>
          <div className="chips">
            {counts.map((c) => <span key={c.key} className="chip" style={{ borderColor: COLORS[c.key], color: COLORS[c.key] }}>{c.value} {c.name}</span>)}
          </div>
        </div>
      </div>

      <div className="grid grid-3 mt">
        <div className="card"><h3>Check results</h3>
          <div className="chart sm"><ResponsiveContainer><PieChart>
            <Pie data={counts} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={3}>
              {counts.map((c) => <Cell key={c.key} fill={COLORS[c.key]} />)}
            </Pie><Tooltip /><Legend />
          </PieChart></ResponsiveContainer></div>
        </div>
        <div className="card"><h3>Headings</h3>
          <div className="chart sm"><ResponsiveContainer><BarChart data={hData}>
            <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
            <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
          </BarChart></ResponsiveContainer></div>
        </div>
        <div className="card"><h3>Links ({scan.links.total})</h3>
          {linkData.length === 0 ? <p className="muted">No links found.</p> : (
            <div className="chart sm"><ResponsiveContainer><PieChart>
              <Pie data={linkData} dataKey="value" outerRadius={75}>{linkData.map((d) => <Cell key={d.name} fill={d.color} />)}</Pie>
              <Tooltip /><Legend />
            </PieChart></ResponsiveContainer></div>
          )}
        </div>
      </div>

      <div className="card mt">
        <h3>SEO checks</h3>
        <ul className="checks">
          {sorted.map((c) => (
            <li key={c.title}>
              <span className="dot" style={{ background: COLORS[c.status] }} />
              <div><strong>{c.title}</strong> <span className="tag">{c.category}</span><p className="muted">{c.detail}</p></div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-2 mt">
        <div className="card"><h3>Meta data</h3>
          <dl className="meta">
            {[['Title', scan.meta.title], ['Description', scan.meta.description], ['Canonical', scan.meta.canonical],
              ['Language', scan.meta.lang], ['Words', scan.meta.wordCount], ['Images', `${scan.images.total} (${scan.images.missingAlt} missing alt)`]]
              .map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || <em className="muted">Not set</em>}</dd></div>)}
          </dl>
        </div>
        <div className="card"><h3>Heading outline</h3>
          {scan.headings.list.length === 0 ? <p className="muted">No headings found.</p> : (
            <ul className="outline">
              {scan.headings.list.map((h, i) => <li key={i} style={{ paddingLeft: (h.level - 1) * 16 }}><b>H{h.level}</b> {h.text}</li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
