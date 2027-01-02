/* yomioto connector
{
  "format": 1,
  "id": "wikisource-en",
  "name": "Wikisource",
  "about": "Novels and classics in English from Wikisource, the free library.",
  "version": 4,
  "languages": [
    "en"
  ],
  "site": "https://en.wikisource.org",
  "hosts": [
    "thumb.wikimedia.org",
    "upload.wikimedia.org"
  ],
  "every": 1000,
  "lists": [
    {
      "id": "classics",
      "name": "Classics"
    },
    {
      "id": "novels",
      "name": "Novels"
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
          "id": "adventure",
          "name": "Adventure"
        },
        {
          "id": "science-fiction",
          "name": "Science fiction"
        },
        {
          "id": "mystery",
          "name": "Mystery"
        },
        {
          "id": "romance",
          "name": "Romance"
        },
        {
          "id": "detective",
          "name": "Detective"
        },
        {
          "id": "horror",
          "name": "Horror"
        },
        {
          "id": "children",
          "name": "Children’s"
        },
        {
          "id": "gothic",
          "name": "Gothic"
        }
      ],
      "lists": [
        "novels"
      ]
    }
  ],
  "server": false,
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true
}
*/
const options = {"categories":{"adventure":"Category:Adventure novels","children":"Category:Children's literature","detective":"Category:Detective novels","gothic":"Category:Gothic fiction","horror":"Category:Horror novels","mystery":"Category:Mystery novels","novels":"Category:Novels","romance":"Category:Romance novels","science-fiction":"Category:Science fiction novels"},"classics":["Pride and Prejudice (1813)","Frankenstein, or the Modern Prometheus (Revised Edition, 1831)","Alice's Adventures in Wonderland (1866)","Treasure Island (1911)"],"drop":".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl","language":"en","steps":{"before":".wst-header-back-link a","header":".wst-header-mainblock","next":".wst-header-forward-link a"}};
// Wikis that run MediaWiki, as the Wikisource libraries do. A work is a page, and its chapters are the pages under it,
// in the order the work's own page links to them.
// options: { language, classics: [titles], categories: { list or option id: "Category:…" }, drop: selector of what is not part of the text,
//   steps: { header, before, next } } — selectors for opened: the header of a chapter's page, and its links to the chapters beside it

const page = (title) => site.page("/w/rest.php/v1/page/" + encodeURIComponent(title.replaceAll(" ", "_")) + "/html");

// A small picture of each page comes in the same answer, from Wikimedia's picture host.
const PICTURES = { prop: "pageimages", piprop: "thumbnail", pithumbsize: 120, pilimit: 50 };

const ask = (fields) => site.json("/w/api.php?" + site.query({ action: "query", ...fields, format: "json", formatversion: 2 }));

// One novel for each work: a page under a work stands for the work.
function works(pages) {
  const found = new Map();
  for (const page of pages) {
    const title = page.title.split("/")[0];
    const picture = page.thumbnail?.source;
    if (!found.has(title)) found.set(title, { key: title, title, cover: picture });
    else if (page.title === title && picture) found.get(title).cover = picture;
  }
  return [...found.values()];
}

// "classics" is a fixed choice. Any other list is one of the wiki's own categories: options.categories[id] is its name, and
// the filter "genre", when the reader chose from it, names another category of the same object.
function list(id, next, want) {
  if (id === "classics") return { novels: options.classics.map((title) => ({ key: title, title })) };
  const category = options.categories[want?.genre ?? id];
  const got = ask({ generator: "categorymembers", gcmtitle: category, gcmnamespace: 0, gcmlimit: 50, gcmcontinue: next, ...PICTURES });
  const pages = (got.query?.pages ?? []).sort((a, b) => a.title.localeCompare(b.title));
  return { novels: works(pages), next: got.continue?.gcmcontinue };
}

function search(words, next) {
  const got = ask({ generator: "search", gsrsearch: words, gsrnamespace: 0, gsrlimit: 20, gsroffset: next, ...PICTURES });
  // The answer is in the order of the pages' numbers. "index" is the order of the search.
  const pages = (got.query?.pages ?? []).sort((a, b) => a.index - b.index);
  return { novels: works(pages), next: got.continue?.gsroffset };
}

// The chapters of the work or volume `key`: the pages under it, in the order a page links to them.
// links: [{ title, anchor, text, address }], `title` the name of the page that the link leads to.
function contents(key, links) {
  const inside = links.filter((c) => c.title.startsWith(key + "/"));
  // A link to a place inside a page, as "see page 43", is not the contents, unless there are no others.
  const whole = inside.filter((c) => c.anchor === undefined);
  // An arrow such as ">>>" also leads to a chapter, so its name is the first link's that has a letter or a digit.
  const names = new Map();
  for (const { title, text, address } of whole.length ? whole : inside) {
    if (!names.get(title)?.name) names.set(title, { name: /[\p{L}\p{N}]/u.test(text) ? text : "", address });
  }
  const chapters = [...names].map(([title, { name, address }]) => ({ key: title, title: name || title.slice(key.length + 1).replaceAll("_", " "), address }));
  // A page with chapters under it, as "Volume 1" over "Volume 1/Chapter 1", only lists them.
  const parts = new Set(chapters.flatMap((c) => c.key.split("/").slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join("/"))));
  // Some wikis also link the whole work on one page, which would be every chapter once more.
  return chapters.filter((c) => !parts.has(c.key) && c.key.slice(c.key.lastIndexOf("/") + 1) !== options.whole);
}

// No picture is asked for here: the one request would take the whole novel with it when it fails. The app keeps the one that
// came with the list or the search.
function novel(key) {
  const links = page(key).all("a[href^='./']").flatMap((a) => {
    // A "?" in the address as it stands leads to a page that nobody has written yet. One in a title is written %3F.
    const [raw, anchor] = a.attr("href").split("#");
    return raw.includes("?") ? [] : [{ title: decodeURIComponent(raw).slice(2).replaceAll("_", " "), anchor, text: a.text }];
  });
  const own = contents(key.replaceAll("_", " "), links).map(({ key, title }) => ({ key, title }));
  return {
    title: key, language: options.language, link: "/wiki/" + encodeURIComponent(key.replaceAll(" ", "_")),
    chapters: own.length ? own : [{ key, title: key }],   // a short work is one page
  };
}

// Pictures are left out, so what is written under them goes too. "#toc" is the list of headings that some pages carry.
function story(body) {
  body.drop("figure, #toc");
  return options.drop ? body.drop(options.drop) : body;
}

function chapter(key) {
  return story(page(key).one("body"));
}

// The name of the page at an address under /wiki/, such as "Work/Chapter 1". Nothing for any other, such as that of a page
// nobody has written yet.
function named(address) {
  const path = /^https:\/\/[^/]+\/wiki\/([^?#]*)(#|$)/.exec(address ?? "")?.[1];
  return path === undefined ? undefined : decodeURIComponent(path).replaceAll("_", " ");
}

// A page of the wiki as the reader opened it. A work's page, or a volume's, lists the pages under it. A page under a work is a
// chapter, and is read only when the header that the options name is there to say what comes before and after it.
function opened(address, page) {
  const here = named(address);
  const body = page.one("#mw-content-text .mw-parser-output");
  // "ns-0" is the wiki's texts: not "Author:", "Category:" and the like.
  if (!here || !body || !page.one("body.ns-0")) return null;
  const work = here.split("/")[0];
  const novel = { title: work, language: options.language, link: /^[^?#]*?\/wiki\/[^/?#]+/.exec(address)[0] };

  const links = body.all("a[href]").flatMap((a) => {
    // link() gives the address without its #part.
    const address = a.link(), title = named(address);
    return title ? [{ title, anchor: a.attr("href").split("#")[1], address, text: a.text }] : [];
  });
  const parts = contents(here, links);
  if (parts.length) {
    // The first picture that is more than an icon: on a work's page, its title page or a drawing from it.
    const picture = body.all("img").find((img) => Number(img.attr("width")) >= 150);
    return { novel: { ...novel, cover: picture?.link("src"), chapters: parts.map((c) => ({ key: c.address, title: c.title })) } };
  }

  const steps = options.steps;
  if (here === work || !steps || !body.one(steps.header)) return null;
  // Only a page of the same work: "back" from a first chapter often leads to the work's own page.
  const step = (css) => {
    const a = body.one(css);
    return named(a?.link())?.startsWith(work + "/") ? a : null;
  };
  const before = step(steps.before), next = step(steps.next);
  const title = here.slice(here.lastIndexOf("/") + 1);
  return { novel, chapter: { title, before, next, text: story(body) } };
}
