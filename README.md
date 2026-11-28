# SEOScanner – Automated SEO Testing Tool (MERN)

Analyze meta tags, headings, links, images and other on-page SEO issues for any public URL.

## Run locally
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).

```bash
# 1) API
cd server && cp .env.example .env && npm install && npm run dev     # http://localhost:5000
# 2) Frontend (new terminal)
cd client && npm install && npm run dev                              # http://localhost:5173
```

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/scans `{url}` | Run a new scan |
| GET | /api/scans | Scan history (latest 50) |
| GET | /api/scans/:id | Full report |
| DELETE | /api/scans/:id | Delete a scan |

## Notes
- Scanner blocks private/internal IPs (SSRF protection), limits redirects, size and timeout.
- Score = pass 100% / warning 50% / fail 0% averaged over all checks.
- Not included yet: user login, multi-page crawling, scheduled re-scans, PDF export.
