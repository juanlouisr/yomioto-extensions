# yomioto connectors

A **connector** knows one site: what can be read there, a novel's chapters, and a chapter's text. This repository holds
connectors for [yomioto](https://github.com/juanlouisr/yomioto). The app ships with none; a reader adds a repository, then picks from it.

## Which sites are allowed

A connector may only be here when its text may be read this way:

- the text is in the public domain or under a free licence, or the site's terms or the author allow apps to fetch it, or
- it is the reader's own server (OPDS).

Never: a site with a bot check, a sign-in, or terms against it. yomioto does not get around any of them. Say in `rights`
why the text may be read; the reader sees it.

## The connectors

| Id | Site | Search |
|---|---|---|
| `wikisource-en`, `-zh`, `-ja`, `-fr`, `-de`, `-es`, `-it` | Wikisource | yes |
| `aozora` | Aozora Bunko (Japanese) | only titles of its 500 most read works, and author names |
| `standard-ebooks` | Standard Ebooks | yes |
| `textos-info` | textos.info (Spanish) | yes, often slow |
| `opds` | the reader's own book server | yes |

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
| `lists`, `search` | what can be browsed (`{ "id", "name" }`, at most 8), and whether it can be searched. One of the two at least |
| `filters` | what can be chosen about lists and the search, at most 8. See below |
| `server` | true: the reader types the address of their own server |
| `rights` | why the text may be read here |
| `base`, `options` | a file of `bases/` without `.js`, and what it is told. A function of yours replaces the base's of the same name |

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

Add the `next` it printed to get the next part. It asks the real site at the pace the app would, and keeps the answers in
`.answers/` for an hour, so changing a selector asks nothing again. `--fresh` asks again. Be kind to the site.

For a server of your own, set `CONNECT_ADDRESS`, and `CONNECT_NAME` and `CONNECT_PASSWORD` if it needs them.

## Test it

`--keep` writes what was asked into `pages/` and the `answers` of `tests.json`. Keep only public-domain text or filler,
and look at the addresses before you commit. Then write the calls:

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

A server connector is tested as if the reader had typed `https://server.example.org`; `"server": "<address>"` in
`tests.json` says another.

After a test answers 429 or 503, that host rests until the run ends, so put such a call last.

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
