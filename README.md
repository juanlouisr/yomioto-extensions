# yomioto connectors

A **connector** knows one site: what can be read there, a novel's chapters, and a chapter's text. This repository holds
connectors for [yomioto](https://github.com/juanlouisr/yomioto). The app ships with none; a reader adds a repository, then picks from it.

## Which sites are allowed

A connector may only be here when its text may be read this way:

- the text is in the public domain or under a free licence, or the site's terms or the author allow apps to fetch it, or
- it is the reader's own server (OPDS).

Never: a site with a bot check, a sign-in, or terms against it. yomioto does not get around any of them. Say in `rights`
why the text may be read; the reader sees it.

A connector that only reads pages which the reader opened asks the site for nothing, so a check for a person does not rule
it out: the reader passes it. Everything else in the rule stays. See [Pages the reader opens](#pages-the-reader-opens).

## The connectors

| Id | Site | Search |
|---|---|---|
| `wikisource-en`, `-zh`, `-ja`, `-fr`, `-de`, `-es`, `-it` | Wikisource | yes |
| `aozora` | Aozora Bunko (Japanese) | only titles of its 500 most read works, and author names |
| `standard-ebooks` | Standard Ebooks | yes |
| `textos-info` | textos.info (Spanish) | yes, often slow |
| `opds` | the reader's own book server | yes |

The Wikisource connectors also read a page that the reader opened. A work's page gives the list of its parts; a chapter's
page gives its text and its neighbours, except in German, where the app finds the chapter by itself.

`bases/wordpress.js` is here without any site: each one needs its author's permission, or terms that someone has read.

A Calibre server that is set to "digest" sign-in does not work. Set it to "basic", over https or in your own home.

## The folders

    connectors/<id>/connector.js   the manifest, then the code. The folder's name is the id
    connectors/<id>/tests.json     calls, and what must come out
    connectors/<id>/pages/         saved answers. Only text in the public domain, or filler
    connectors/<id>/broken.txt     if it no longer works: one sentence the reader sees
    bases/<name>.js                code shared by several sites. No manifest
    bases/tests/<id>/              made-up connectors that test the bases. They are not published
    connector.d.ts                 the types, for your editor
    dist/                          what the app downloads. Built, and committed

You need Rust, and the app's repository beside this one (or set `YOMIOTO` to where it is).

## Write one

A connector is one JavaScript file. It begins with `/* yomioto connector`, then the manifest as JSON, then `*/`.
No modules, no async, no `fetch`: you ask with `site.get`, `site.json` and `site.page`. See `connector.d.ts`.

| Field | |
|---|---|
| `format` | 1 |
| `id` | 2 to 40 of `a-z`, `0-9`, `-`. Never change it: every novel on a reader's shelf is known by it |
| `name`, `about` | 1 to 60 and 1 to 300 letters |
| `version` | from 1; raise it with every change |
| `languages` | at least one, such as `"zh-Hant"` |
| `site` | `https://host`, nothing after it. `""` with `server` |
| `hosts` | more hosts it may ask, at most 8 |
| `every` | milliseconds between requests when many chapters are fetched, 1000 to 60000 |
| `lists`, `search` | what can be browsed (`{ "id", "name" }`, at most 8), and whether it can be searched. One of the two at least, unless `opened` |
| `opened` | true: it reads a page that the reader opened, with a function `opened`. Not with `server` |
| `filters` | what can be chosen about lists and the search, at most 8. See below |
| `server` | true: the reader types the address of their own server |
| `rights` | why the text may be read here |
| `base`, `options` | a file of `bases/` without `.js`, and what it is told. A function of yours replaces the base's of the same name |

## Pages the reader opens

A yomioto reader can open any page inside the app and read it from there. The app finds the text by what a page looks
like. With `"opened": true` your `opened(address, page)` says where things are on your site. `page` is the page as a node,
like one from `site.page`; `connector.d.ts` has what you return.

- Return `null`, or neither `novel` nor `chapter`, for a page you don't know: the app finds the chapter by itself.
- What you say of `before` and `next` is whole: one that you leave out does not exist. When you can't tell where they are
  on a page, return no `chapter`. On a chapter's page, what you leave out of the novel's title, authors and language, the app
  fills in itself.
- Give the novel's `link`, the same on its own page, on every part of a list cut into pages and on its chapters. It is how
  the app knows they are one novel, and what "Look for new chapters" opens.
- List only the chapters that are on the page. The app adds them to those it has and does not drop one that you leave out.
- A `before` or `next` given as a link names the next chapter by its words. One that leads to the page itself is none.
- `throw new Locked()` for a text only for members, `throw new Gone()` for a page that is not there. The reader gets those
  words, and the app does not look for a chapter itself.
- `site.get`, `site.json` and `site.page` are refused: the call ends. `site.parse`, `site.query` and `site.home` work.
- A `cover` counts only when an `img` or `source` on the page has that address.
- A connector with `opened` may have no `lists` and no `search`, and then it needs no `novel` and no `chapter`. An app from
  before `opened` passes over such a connector in a repository. Don't take these away from a connector that had them: the
  novels that readers added through them could no longer be looked at for new chapters or fetched.

**A small one, whole.** The site is made up. It has a novel's own page with a list of chapters, and chapter pages with
links to the neighbours. This is `connectors/lantern-shelf/connector.js`:

```js
/* yomioto connector
{
  "format": 1, "id": "lantern-shelf", "name": "Lantern Shelf",
  "about": "Serials on lantern.example.org, read from the pages you open.", "version": 1,
  "languages": ["en"], "site": "https://lantern.example.org",
  "opened": true,
  "rights": "A made-up site. Say here why its text may be read."
}
*/
function opened(address, page) {
  const story = page.one('#story');
  if (story) {                                     // a chapter's page
    story.drop('.share');
    const back = page.one('a.novel');              // the link to the novel's own page
    return {
      novel: back ? { title: back.text, link: back.link() } : {},
      chapter: {
        title: page.one('h1').text,
        text: story,
        before: page.one('a.prev'),                // not on the page: null, so there is none
        next: page.one('a.next'),
      },
    };
  }
  const chapters = page.all('ol.chapters a');      // the novel's own page
  if (!chapters.length) return null;               // any other page: the app looks for itself
  return {
    novel: {
      title: page.one('h1').text,
      authors: [page.one('.author')?.text],
      about: page.one('.about')?.text,
      cover: page.one('img.cover')?.link('src'),
      link: address.split('?')[0],                 // the same on every part of a list cut into pages
      chapters: chapters.map(a => ({ key: a.link(), title: a.text })),
    },
  };
}
```

A real site has to pass [the rule above](#which-sites-are-allowed), and `rights` says how it does.

**From a saved page to the app:**

1. Open the novel's own page and a chapter's page in your browser, and pass the check if one comes. For each, run
   `copy(document.documentElement.outerHTML)` in the console and paste into a file, such as `chapter.html`. A phone may
   get another page than a computer (see below).
2. See what your function reads on it, with the page's real address. `--file` asks the site for nothing:

       ./connect try lantern-shelf opened https://lantern.example.org/tide/2 --file chapter.html

   It prints the title, `before`, `next`, the paragraphs and the novel's `link`, or `null: it doesn't know this page`. Read
   the paragraphs from first to last: a notice or a button among them is something to `drop`.
3. For your own use you can stop here. Put `connector.js` on the phone and take it in with Settings → Sites → "Add from a
   file". With a `base`, build first and take `dist/<id>.js`. A connector added this way gets no updates.
4. To publish it, add `--keep` to the command of step 2, which saves the page under `pages/` and starts `tests.json`. A
   saved page holds the site's text, so put filler of your own in its place before you commit. Save a page that is none of
   the two the same way, and write the `calls` in `tests.json`:

```json
{ "call": ["opened", "https://lantern.example.org/tide"],
  "expect": { "title": "The Tide Lamp", "at_least": 3, "first": "1. The Harbour", "cover": true } },
{ "call": ["opened", "https://lantern.example.org/tide/2"],
  "expect": { "chapter": "2. The Lamp", "before": true, "next": "https://lantern.example.org/tide/3" } },
{ "call": ["opened", "https://lantern.example.org/about"], "expect": null }
```

5. `./connect build`, then `./connect check` ([Publish it](#publish-it)). The app gets it from a repository like any other.

In the app its row in Sites says "Its pages open here". A tap opens the site inside yomioto, and "Read here" under a page
takes the chapter, or the novel with its list.

**A site with a check for a person.** `connect` can't pass it and must not try. Open the page in your own browser, save it
(or copy `document.documentElement.outerHTML` from the console, when scripts build the text), and give that file:

    ./connect try <id> opened <address> --file page.html

A phone often gets another page than a computer, so look at both (your browser's phone view). Without `--file`, `try` asks
for the page as for any other call.

**What the app's copy of a page does not have:** scripts (except `application/ld+json`), styles, `noscript`, `template`,
comments, and whatever a person can't see: `hidden`, `display: none` and the like, also when a style sheet does it. Inside a
closed `details` only the `summary` is there. `connect` takes out the first five, `hidden` and an inline `display:none`. It
does not run style sheets, so a selector that works on a saved page may find nothing in the app if the site hides that part.

## Filters, and what a list may say of a novel

`{ "id": "genre", "name": "Genre", "options": [{ "id": "war", "name": "War" }], "many": true, "lists": ["all"], "search": true }`

2 to 200 options (1 with `many`). Without `many` one is chosen, and the first is what the site does by itself: it is never
sent. `lists` left out means all lists. An order is a filter too. In a filter with the id `language` the options are
languages, and the app fills it in when it searches all sites. `list(id, next, want)` and `search(words, next, want)` get
the choices; `next` is undefined on a first page and must carry what the next page needs.

A found novel may carry `cover` (a small picture), `language`, `genres`, `chapters` and `finished`, when the same answer
says so. A search is one call, over all sites at once: aim at one request, three at most.

Keys of novels and chapters are the site's own lasting names, never a place in a list. Chapters come in reading order.
Throw `Gone` or `Locked` when the site says so. A chapter is the element that holds the text, not the whole page.

A connector may ask at most 20 things in one call, gets at most 4 MB for each, and has 3 seconds of its own time.

## Try it

    ./connect try <id> list <list id>
    ./connect try <id> search <words>
    ./connect try --want=genre=war <id> list <list id>
    ./connect try <id> novel <key>
    ./connect try <id> chapter <key>
    ./connect try <id> opened <address> [--file page.html]

Add the `next` it printed to get the next part. It asks the real site at the pace the app would, and keeps the answers in
`.answers/` for an hour, so changing a selector asks nothing again. `--fresh` asks again. Be kind to the site.

For a server of your own, set `CONNECT_ADDRESS`, and `CONNECT_NAME` and `CONNECT_PASSWORD` if it needs them.

## Test it

`--keep` writes what was asked into `pages/` and the `answers` of `tests.json` (a `--file` page as the script gets it). Keep
only public-domain text or filler, and look at the addresses before you commit. Then write the calls:

```json
{
  "answers": { "https://example.org/book/1": "pages/book.html", "https://example.org/book/2": 404 },
  "calls": [
    { "call": ["novel", "1"], "expect": { "title": "A Book", "at_least": 10, "first": "Chapter 1", "next": false } },
    { "call": ["novel", "2"], "expect": { "error": "Gone" } }
  ]
}
```

An address is written exactly as it is asked; a POST is `"POST <address>"`. A number is a status with nothing in it.
A call may have `"want": { "genre": "war" }` beside `"call"`. `expect` knows `cover`, `genres`, `title`, `at_least` (novels, chapters, or paragraphs of a chapter), `first` and `last` (how they begin),
`next` (whether there is one), `file` and `error`. A redirect can't be written: use the address it leads to.

A call of `opened` is `["opened", "<address>"]`, with that address in `answers`. Its `expect` knows `title` (the novel's),
`chapter` (the chapter's title), `at_least`, `first` and `last` (the paragraphs on a chapter's page, else the listed
chapters), `before` and `next` (whether there is one, or which address), `cover`, `genres` and `error`. `"expect": null` is
for a page it doesn't know.

A server connector is tested as if the reader had typed `https://server.example.org`; `"server": "<address>"` in
`tests.json` says another.

After a test answers 429 or 503, that host rests until the run ends, so put such a call last.

## The bases

`bases/mediawiki.js` is for wikis like Wikisource. For `opened` it reads the list of parts on a work's page by itself. A
chapter's page it reads only with `"steps": { "header", "before", "next" }` in `options`: selectors of the header above the
text and of the two links to the chapters beside it. Without that header on a page, the app finds the chapter.

`bases/wordpress.js` reads a novel's category page by itself. A post it reads only with the same `steps`: the block of links
around a post and the two in it. A theme's own links go by date over all posts, so name them only where that is the order of
the novel. A post counts for a novel only when it shows a link to its category and `title` is that category's name.

## Publish it

    ./connect build    # writes dist/
    ./connect check    # every manifest and test, and that dist/ is up to date. No network

`build` refuses a file that changed while its version did not go up. (Not yet published? Delete its file in `dist/`.)
Commit the sources together with `dist/`.

To try `dist/` on a phone in the same house: `python3 -m http.server 8137 -d dist`, and add `192.168.x.x:8137` as a
repository in the app.

## Licence

The code is under the [Apache License 2.0](LICENSE). The licence does not cover the novels. Each connector says in
`rights` why its texts may be read, and the saved answers in `pages/` keep the terms of the site they came from.
