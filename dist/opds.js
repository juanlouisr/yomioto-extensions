/* yomioto connector
{
  "format": 1,
  "id": "opds",
  "name": "My library",
  "about": "The books on your own OPDS server, such as Calibre or Kavita.",
  "version": 2,
  "languages": [
    "en"
  ],
  "site": "",
  "hosts": [],
  "every": 1000,
  "lists": [
    {
      "id": "books",
      "name": "Books"
    }
  ],
  "search": true,
  "server": true,
  "rights": "Your own books, from your own server."
}
*/
// OPDS 1.2. A feed lists books, or leads to further feeds. A book's key is the address of its EPUB.
const ATOM = "link[type^='application/atom+xml']";

// Only what can be had freely: not what is sold, lent or a sample.
const epub = (entry) => entry.all("link[rel^='http://opds-spec.org/acquisition'][type^='application/epub+zip']")
  .find((a) => !/\/(buy|borrow|subscribe|sample)$/.test(a.attr("rel")));

function books(feed) {
  const novels = feed.all("entry").flatMap((entry) => {
    const link = epub(entry);
    if (!link) return [];
    // The small picture, or else the only one there is.
    const picture = entry.one("link[rel$='/image/thumbnail']") ?? entry.one("link[rel$='/image']");
    return [{
      key: link.link(), title: entry.one("title").text, author: entry.all("author > name").map((n) => n.text).join(", "),
      cover: picture && !picture.attr("href").startsWith("data:") ? picture.link() : undefined,
      genres: entry.all("category").map((c) => c.attr("label") ?? c.attr("term")),
    }];
  });
  return { novels, next: feed.one("feed > link[rel='next']")?.link() };
}

function list(id, next) {
  let feed = site.page(next ?? site.home);
  // A server begins with a menu. Its first entry is followed, twice at most.
  for (let step = 0; step < 2 && !books(feed).novels.length; step++) {
    const down = feed.one("entry " + ATOM);
    if (!down) break;
    feed = site.page(down.link());
  }
  return books(feed);
}

function search(words, next) {
  if (next) return books(site.page(next));
  const start = site.page(site.home);
  let found = start.one("feed > link[rel='search'][type^='application/atom+xml']");
  if (!found) {
    // The other way to say it: a description that holds the template.
    const about = start.one("feed > link[rel='search']");
    found = about && site.page(about.link()).one("url[type^='application/atom+xml']");
  }
  if (!found) return { novels: [] };
  const template = found.attr("template") ? found.link("template") : found.link();
  return books(site.page(template.replace("{searchTerms}", encodeURIComponent(words)).replace(/\{[^}]*\}/g, "")));
}

function novel(key) {
  return { file: key };
}
