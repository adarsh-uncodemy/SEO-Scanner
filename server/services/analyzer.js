const axios = require("axios");
const cheerio = require("cheerio");
const dns = require("dns").promises;
const net = require("net");

function isPrivate(ip) {
  if (net.isIPv6(ip))
    return ip === "::1" || /^f[cd]/i.test(ip) || /^fe80/i.test(ip);
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}

async function assertPublic(u) {
  const { address } = await dns.lookup(u.hostname);
  if (isPrivate(address))
    throw new Error("Private or internal addresses cannot be scanned");
}

// Manual redirect handling so every hop is validated (SSRF protection)
async function fetchPage(input) {
  let u = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
  for (let i = 0; i < 4; i++) {
    if (!["http:", "https:"].includes(u.protocol))
      throw new Error("Only http/https URLs are allowed");
    await assertPublic(u);
    const t = Date.now();
    const res = await axios.get(u.href, {
      timeout: 10000,
      maxRedirects: 0,
      maxContentLength: 3e6,
      validateStatus: () => true,
      headers: { "User-Agent": "SEOScannerBot/1.0", Accept: "text/html" },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      u = new URL(res.headers.location, u);
      continue;
    }
    return { res, url: u, ms: Date.now() - t };
  }
  throw new Error("Too many redirects");
}

async function analyze(input) {
  let page;
  try {
    page = await fetchPage(input.trim());
  } catch (e) {
    throw new Error(
      e.code === "ENOTFOUND"
        ? "Domain could not be found"
        : e.code === "ERR_INVALID_URL"
          ? "Invalid URL"
          : e.message,
    );
  }

  const { res, url, ms } = page;
  if (typeof res.data !== "string" || !res.data.includes("<"))
    throw new Error("URL did not return an HTML page");

  const $ = cheerio.load(res.data);
  const checks = [];
  const add = (category, title, status, detail) =>
    checks.push({ category, title, status, detail });
  const attr = (sel, a) => ($(sel).first().attr(a) || "").trim();

  // Meta
  const title = $("title").first().text().trim();
  const description = attr('meta[name="description"]', "content");
  const canonical = attr('link[rel="canonical"]', "href");
  const lang = attr("html", "lang");
  const robots = attr('meta[name="robots"]', "content");
  const ogTitle = attr('meta[property="og:title"]', "content");
  const ogImage = attr('meta[property="og:image"]', "content");

  if (!title) add("Meta", "Title tag", "fail", "Missing <title> tag.");
  else if (title.length < 30 || title.length > 60)
    add(
      "Meta",
      "Title tag",
      "warn",
      `Title is ${title.length} characters. Aim for 30-60.`,
    );
  else
    add(
      "Meta",
      "Title tag",
      "pass",
      `Good length (${title.length} characters).`,
    );

  if (!description)
    add("Meta", "Meta description", "fail", "Missing meta description.");
  else if (description.length < 70 || description.length > 160)
    add(
      "Meta",
      "Meta description",
      "warn",
      `Description is ${description.length} characters. Aim for 70-160.`,
    );
  else
    add(
      "Meta",
      "Meta description",
      "pass",
      `Good length (${description.length} characters).`,
    );

  add(
    "Meta",
    "Viewport (mobile)",
    $('meta[name="viewport"]').length ? "pass" : "fail",
    $('meta[name="viewport"]').length
      ? "Viewport tag found."
      : "Missing viewport meta tag; page may not be mobile friendly.",
  );
  add(
    "Meta",
    "Canonical URL",
    canonical ? "pass" : "warn",
    canonical
      ? "Canonical link found."
      : "No canonical link; duplicate content risk.",
  );
  add(
    "Meta",
    "Language attribute",
    lang ? "pass" : "warn",
    lang ? `lang="${lang}"` : "Missing lang attribute on <html>.",
  );
  add(
    "Meta",
    "Indexability",
    /noindex/i.test(robots) ? "fail" : "pass",
    /noindex/i.test(robots)
      ? "Page is set to noindex."
      : "Page can be indexed.",
  );
  add(
    "Meta",
    "Open Graph tags",
    ogTitle && ogImage ? "pass" : "warn",
    ogTitle && ogImage
      ? "og:title and og:image found."
      : "Add og:title and og:image for social sharing.",
  );

  // Headings
  const headings = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0, list: [] };
  let prev = 0,
    skipped = false;
  $("h1,h2,h3,h4,h5,h6").each((_, el) => {
    const level = Number(el.tagName[1]);
    headings["h" + level]++;
    if (headings.list.length < 60)
      headings.list.push({
        level,
        text: $(el).text().trim().replace(/\s+/g, " ").slice(0, 120),
      });
    if (prev && level > prev + 1) skipped = true;
    prev = level;
  });
  if (headings.h1 === 0) add("Headings", "H1 heading", "fail", "No H1 found.");
  else if (headings.h1 > 1)
    add(
      "Headings",
      "H1 heading",
      "warn",
      `${headings.h1} H1 tags found. Use exactly one.`,
    );
  else add("Headings", "H1 heading", "pass", "Exactly one H1.");
  add(
    "Headings",
    "Heading hierarchy",
    skipped ? "warn" : "pass",
    skipped
      ? "Heading levels are skipped (e.g. H2 to H4)."
      : "Heading order is logical.",
  );

  // Images
  const imgs = $("img");
  const missingAlt = imgs.filter(
    (_, el) => !($(el).attr("alt") || "").trim(),
  ).length;
  add(
    "Images",
    "Image alt text",
    missingAlt === 0
      ? "pass"
      : missingAlt / Math.max(imgs.length, 1) > 0.3
        ? "fail"
        : "warn",
    missingAlt === 0
      ? `All ${imgs.length} images have alt text.`
      : `${missingAlt} of ${imgs.length} images are missing alt text.`,
  );

  // Links
  const links = { total: 0, internal: 0, external: 0, empty: 0 };
  $("a").each((_, el) => {
    const href = ($(el).attr("href") || "").trim();
    links.total++;
    if (!href || href === "#" || /^javascript:/i.test(href)) {
      links.empty++;
      return;
    }
    try {
      const l = new URL(href, url);
      if (!/^https?:$/.test(l.protocol)) return;
      l.hostname === url.hostname ? links.internal++ : links.external++;
    } catch {
      links.empty++;
    }
  });
  add(
    "Links",
    "Empty / broken anchors",
    links.empty === 0 ? "pass" : "warn",
    links.empty === 0
      ? "No empty links found."
      : `${links.empty} links have an empty or placeholder href.`,
  );
  add(
    "Links",
    "Internal linking",
    links.internal >= 3 ? "pass" : "warn",
    `${links.internal} internal links found.`,
  );

  // Content & technical
  $("script,style,noscript").remove();
  const wordCount = $("body").text().split(/\s+/).filter(Boolean).length;
  add(
    "Content",
    "Word count",
    wordCount >= 300 ? "pass" : "warn",
    `${wordCount} words${wordCount < 300 ? ". Thin content (<300 words)." : "."}`,
  );
  add(
    "Technical",
    "HTTPS",
    url.protocol === "https:" ? "pass" : "fail",
    url.protocol === "https:"
      ? "Secure connection."
      : "Site is not served over HTTPS.",
  );
  add(
    "Technical",
    "HTTP status",
    res.status === 200 ? "pass" : "fail",
    `Server responded with ${res.status}.`,
  );
  add(
    "Technical",
    "Response time",
    ms < 1500 ? "pass" : ms < 3000 ? "warn" : "fail",
    `${ms} ms to receive the page.`,
  );

  const points = checks.reduce(
    (s, c) => s + (c.status === "pass" ? 1 : c.status === "warn" ? 0.5 : 0),
    0,
  );

  return {
    url: input.trim(),
    finalUrl: url.href,
    score: Math.round((points / checks.length) * 100),
    statusCode: res.status,
    loadTimeMs: ms,
    meta: {
      title,
      description,
      canonical,
      lang,
      robots,
      ogTitle,
      ogImage,
      wordCount,
    },
    headings,
    links,
    images: { total: imgs.length, missingAlt },
    checks,
  };
}

module.exports = { analyze };
