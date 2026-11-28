import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={close}><span className="logo-mark">S</span>SEOScanner</Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        <nav className={'nav-links' + (open ? ' open' : '')}>
          <a href="/#features" onClick={close}>Features</a>
          <a href="/#how" onClick={close}>How it works</a>
          <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>
          <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={close}>Scan a site</Link>
        </nav>
      </div>
    </header>
  );
}
