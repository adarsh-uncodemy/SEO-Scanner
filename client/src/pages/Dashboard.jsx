import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import api from '../api';
import ScanForm from '../components/ScanForm.jsx';
import { scoreColor } from '../components/ScoreRing.jsx';

export default function Dashboard() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/scans').then((r) => setScans(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm('Delete this scan?')) return;
    await api.delete('/scans/' + id);
    load();
  };

  const avg = scans.length ? Math.round(scans.reduce((s, x) => s + x.score, 0) / scans.length) : 0;
  const best = scans.length ? Math.max(...scans.map((s) => s.score)) : 0;
  const trend = [...scans].reverse().map((s, i) => ({ n: i + 1, score: s.score, url: s.url }));

  return (
    <div className="container section">
      <h1 className="page-title">Dashboard</h1>
      <div className="card"><h3>New scan</h3><ScanForm /></div>

      <div className="grid grid-3 mt">
        {[['Total scans', scans.length], ['Average score', avg], ['Best score', best]].map(([l, v]) => (
          <div className="card stat" key={l}><span className="muted">{l}</span><strong>{v}</strong></div>
        ))}
      </div>

      <div className="card mt">
        <h3>Score trend</h3>
        {trend.length < 2 ? <p className="muted">Run at least two scans to see your trend.</p> : (
          <div className="chart">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="n" /><YAxis domain={[0, 100]} />
                <Tooltip formatter={(v) => [v, 'Score']} labelFormatter={(n) => trend[n - 1]?.url} />
                <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="card mt">
        <h3>Scan history</h3>
        {loading ? <p className="muted">Loading…</p> : scans.length === 0 ? <p className="muted">No scans yet. Scan your first website above.</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>URL</th><th>Score</th><th>Load</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {scans.map((s) => (
                  <tr key={s._id}>
                    <td className="url-cell"><Link to={'/report/' + s._id}>{s.url}</Link></td>
                    <td><span className="badge" style={{ background: scoreColor(s.score) }}>{s.score}</span></td>
                    <td>{s.loadTimeMs} ms</td>
                    <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td><button className="link-btn" onClick={() => remove(s._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
