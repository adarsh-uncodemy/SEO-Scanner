import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function ScanForm({ big }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/scans', { url });
      nav('/report/' + data._id);
    } catch (ex) {
      setError(ex.response?.data?.error || 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form className={'scan-form' + (big ? ' big' : '')} onSubmit={submit}>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter a website, e.g. example.com" aria-label="Website URL" />
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Scanning…' : 'Scan now'}</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
