/* yomioto connector
{
  "format": 1,
  "id": "standard-ebooks",
  "name": "Standard Ebooks",
  "about": "Free ebooks, carefully made from public-domain texts.",
  "version": 2,
  "languages": [
    "en"
  ],
  "site": "https://standardebooks.org",
  "hosts": [],
  "every": 1000,
  "lists": [
    {
      "id": "new",
      "name": "New"
    },
    {
      "id": "popular",
      "name": "Popular"
    },
    {
      "id": "short",
      "name": "Shortest"
    }
  ],
  "search": true,
  "filters": [
    {
      "id": "genre",
      "name": "Genre",
      "options": [
        {
          "id": "adventure",
          "name": "Adventure"
        },
        {
          "id": "autobiography",
          "name": "Autobiography"
        },
        {
          "id": "biography",
          "name": "Biography"
        },
        {
          "id": "childrens",
          "name": "Children’s"
        },
        {
          "id": "comedy",
          "name": "Comedy"
        },
        {
          "id": "drama",
          "name": "Drama"
        },
        {
          "id": "fantasy",
          "name": "Fantasy"
        },
        {
          "id": "fiction",
          "name": "Fiction"
        },
        {
          "id": "horror",
          "name": "Horror"
        },
        {
          "id": "memoir",
          "name": "Memoir"
        },
        {
          "id": "mystery",
          "name": "Mystery"
        },
        {
          "id": "nonfiction",
          "name": "Nonfiction"
        },
        {
          "id": "philosophy",
          "name": "Philosophy"
        },
        {
          "id": "poetry",
          "name": "Poetry"
        },
        {
          "id": "satire",
          "name": "Satire"
        },
        {
          "id": "science-fiction",
          "name": "Science fiction"
        },
        {
          "id": "shorts",
          "name": "Shorts"
        },
        {
          "id": "spirituality",
          "name": "Spirituality"
        },
        {
          "id": "travel",
          "name": "Travel"
        }
      ],
      "many": true,
      "search": true
    }
  ],
  "server": false,
  "rights": "Public domain in the United States, from Standard Ebooks. Not every book is free in every country."
}
*/
// The website's own catalogue pages, one request for each page the reader asks for. Their feeds and bulk downloads are
// for those who support them and are not used.
const PER_PAGE = 24;
const SORT = { new: "newest", popular: "popularity", short: "length" };

function books(fields, genres, page) {
  const tags = (genres ?? []).map((tag) => "&tags%5B%5D=" + encodeURIComponent(tag)).join("");
  const got = site.page("/ebooks?" + site.query({ ...fields, "per-page": PER_PAGE, page: page ?? null }) + tags);
  // A book that is not yet in the public domain is listed too, without a text.
  const novels = got.all("li[typeof='schema:Book']").filter((li) => !(li.attr("class") ?? "").includes("not-pd")).map((li) => {
    const picture = li.one("img[property='schema:image']")?.link("src");
    return {
      key: li.one("a[property='schema:url']").link(),
      title: li.one("[property='schema:name']").text,
      author: li.all(".author [property='schema:name']").map((n) => n.text).join(", "),
      cover: picture?.replace("@2x", ""),
    };
  });
  return { novels, next: got.one("a[rel='next']") ? (page ?? 1) + 1 : undefined };
}

function list(id, next, want) {
  return books({ sort: SORT[id] }, want?.genre, next);
}

function search(words, next, want) {
  return books({ query: words }, want?.genre, next);
}

function novel(key) {
  const page = site.page(key);
  const article = page.one("article.ebook");
  const epub = article.all("a[class='epub']").find((a) => !a.attr("href").includes("_advanced"));
  if (!epub) throw new Locked();
  return {
    title: article.one("h1[property='schema:name']").text,
    authors: article.all("hgroup [property='schema:author'] [property='schema:name']").map((n) => n.text),
    language: "en",
    about: article.all("[property='schema:description'] p").map((p) => p.text).join("\n\n"),
    genres: article.all("#reading-ease ul.tags a").map((a) => a.text),
    cover: page.one("[property='schema:thumbnailUrl']")?.link("content"),
    link: key,
    // The site's own link to a download. Without the word it answers with a page that asks for a donation first.
    file: epub.link() + "?source=download",
  };
}
