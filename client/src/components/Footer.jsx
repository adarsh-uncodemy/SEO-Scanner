export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span className="logo"><span className="logo-mark">S</span>SEOScanner</span>
        <span className="muted">© {new Date().getFullYear()} SEOScanner. Automated SEO testing.</span>
      </div>
    </footer>
  );
}
