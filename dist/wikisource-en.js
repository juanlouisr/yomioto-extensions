/* yomioto connector
{
  "format": 1,
  "id": "wikisource-en",
  "name": "Wikisource",
  "about": "Classics in English from Wikisource, the free library.",
  "version": 1,
  "languages": [
    "en"
  ],
  "site": "https://en.wikisource.org",
  "hosts": [],
  "every": 1000,
  "lists": [
    {
      "id": "classics",
      "name": "Classics"
    }
  ],
  "search": true,
  "server": false,
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country."
}
*/
const options = {"classics":["Pride and Prejudice (1813)","Frankenstein, or the Modern Prometheus (Revised Edition, 1831)","Alice's Adventures in Wonderland (1866)","Treasure Island (1911)"],"drop":".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl","language":"en"};
// Wikis that run MediaWiki, as the Wikisource libraries do. A work is a page, and its chapters are the pages under it,
// in the order the work's own page links to them.
// options: { language, classics: [titles], drop: selector of what is not part of the text }

const page = (title) => site.page("/w/rest.php/v1/page/" + encodeURIComponent(title.replaceAll(" ", "_")) + "/html");

function list() {
  return { novels: options.classics.map((title) => ({ key: title, title })) };
}

function search(words, next) {
  const got = site.json("/w/api.php?" + site.query({
    action: "query", list: "search", srsearch: words, srlimit: 20, sroffset: next, format: "json", formatversion: 2,
  }));
  // A hit in a chapter stands for its work.
  const titles = new Set(got.query.search.map((hit) => hit.title.split("/")[0]));
  return { novels: [...titles].map((title) => ({ key: title, title })), next: got.continue?.sroffset };
}

function novel(key) {
  const start = "./" + key.replaceAll(" ", "_") + "/";
  const links = page(key).all("a[href^='./']").flatMap((a) => {
    // A "?" in the address as it stands leads to a page that nobody has written yet. One in a title is written %3F.
    const [raw, anchor] = a.attr("href").split("#");
    const href = decodeURIComponent(raw);
    return href.startsWith(start) && !raw.includes("?") ? [{ key: href.slice(2).replaceAll("_", " "), title: a.text || href.slice(start.length).replaceAll("_", " "), anchor }] : [];
  });
  // A link to a place inside a page, as "see page 43", is not the contents, unless there are no others.
  const whole = links.filter((c) => c.anchor === undefined);
  const chapters = (whole.length ? whole : links).map(({ key, title }) => ({ key, title }));
  // A page with chapters under it, as "Volume 1" over "Volume 1/Chapter 1", only lists them.
  const parts = new Set(chapters.flatMap((c) => c.key.split("/").slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join("/"))));
  const own = chapters.filter((c) => !parts.has(c.key));
  return {
    title: key, language: options.language, link: "/wiki/" + encodeURIComponent(key.replaceAll(" ", "_")),
    chapters: own.length ? own : [{ key, title: key }],   // a short work is one page
  };
}

function chapter(key) {
  // Pictures are left out, so what is written under them goes too.
  const body = page(key).one("body").drop("figure");
  return options.drop ? body.drop(options.drop) : body;
}
