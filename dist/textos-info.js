/* yomioto connector
{
  "format": 1,
  "id": "textos-info",
  "name": "textos.info",
  "about": "Free books in Spanish from textos.info, an open digital library.",
  "version": 1,
  "languages": [
    "es"
  ],
  "site": "https://www.textos.info",
  "hosts": [],
  "every": 5000,
  "lists": [
    {
      "id": "popular",
      "name": "Popular"
    },
    {
      "id": "new",
      "name": "New"
    }
  ],
  "search": true,
  "filters": [
    {
      "id": "genre",
      "name": "Genre",
      "options": [
        {
          "id": "all",
          "name": "All"
        },
        {
          "id": "novela",
          "name": "Novela"
        },
        {
          "id": "novela-corta",
          "name": "Novela corta"
        },
        {
          "id": "cuento",
          "name": "Cuento"
        },
        {
          "id": "teatro",
          "name": "Teatro"
        },
        {
          "id": "poesia",
          "name": "Poesía"
        }
      ],
      "lists": [
        "popular"
      ]
    }
  ],
  "server": false,
  "rights": "Public domain, free licences or with the author's permission, as textos.info says of all it holds."
}
*/
// The site's own catalogue for reading apps (OPDS).
const FEED = { popular: "/populares.atom", new: "/novedades.atom" };

function books(feed) {
  const novels = feed.all("entry").map((entry) => ({
    key: entry.one("id").text,
    title: entry.one("title").text,
    author: entry.all("author > name").map((name) => name.text).join(", "),
    cover: entry.one("link[rel='http://opds-spec.org/image/thumbnail']")?.link(),
    language: "es",
    genres: entry.all("category").map((c) => c.attr("label")),
  }));
  return { novels, next: feed.one("feed > link[rel='next']")?.link() };
}

function list(id, next, want) {
  const tag = want?.genre;
  return books(site.page(next ?? (tag ? "/etiqueta.atom&tag=" + encodeURIComponent(tag) : FEED[id])));
}

function search(words, next) {
  return books(site.page(next ?? "/busqueda.atom&query=" + encodeURIComponent(words)));
}

function novel(key) {
  const page = site.page(key);
  const said = (name) => page.all("meta[name='DCTERMS." + name + "']").map((m) => m.attr("content"));
  if (!said("Title").length) throw new Gone();
  return {
    title: said("Title")[0],
    authors: said("Creator"),
    language: said("Language")[0] ?? "es",
    about: said("Description")[0],
    genres: said("Subject").flatMap((s) => s.split(",")),
    cover: page.one("meta[itemprop='image']")?.link("content"),
    link: key,
    file: key + "/epub",
  };
}
