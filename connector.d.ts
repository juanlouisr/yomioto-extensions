// What a connector's script gets and gives. For editors; the app and `connect` do the real checking. See README.md.

type Next = string | number;          // yours: how to get the next part. JSON text of at most 1,000 bytes. Left out = there is no more
// Beyond key, title and author: only what stands in the same answer, never asked for separately. Nonsense in one costs only itself.
interface Found   {
  key: string; title: string; author?: string;
  cover?: string;                     // address of a SMALL picture, on the site or a host in `hosts`
  language?: string; genres?: string[]; chapters?: number; finished?: boolean;
}
// What the reader chose from the manifest's `filters`: a text, or a list for `many`. What was not chosen is absent,
// and the whole of it when nothing was (and always in an app from before filters).
type Want = { [filter: string]: string | string[] } | undefined;
interface Chapter { key: string; title: string; locked?: boolean; text?: Node | string }
interface Results { novels: Found[]; next?: Next }
interface Novel {
  title?: string;                     // must, unless `file` is given (then the found title is used)
  authors?: string[]; language?: string; about?: string; genres?: string[];
  cover?: string;                     // address of a picture
  link?: string;                      // address of the novel's page, for "Open on the site"
  finished?: boolean;
  chapters?: Chapter[]; next?: Next;  // in READING ORDER, first chapter first, also from one part to the next
  file?: string;                      // or: address of an EPUB. Then `chapters` is ignored
}

// What `opened` reads on a page that the reader opened: one of the two parts or both. An address may be relative to the page's;
// for `link`, `chapters`, `before` and `next` only https on the same site counts. See README.md.
interface Opened {
  // What the page says of the novel. On a chapter's page mostly `title` and `link`; on the novel's own page all of it.
  novel?: {
    title?: string; authors?: string[]; language?: string; about?: string; genres?: string[]; finished?: boolean;
    cover?: string;                   // address of a picture that stands on this page
    link?: string;                    // address of the novel's own page
    chapters?: Chapter[];             // those on this page, in READING ORDER. `key`: the address of the chapter's page
  };
  // Only on a chapter's page.
  chapter?: {
    title: string; text: Node | string;
    before?: Node | string | null; next?: Node | string | null;   // the link itself, or an address. Left out or null: there is none
  };
}

// The functions of a connector: top-level `function` declarations, not async.
//   list(id: string, next?: Next, want?: Want): Results       needed when `lists` is not empty
//   search(words: string, next?: Next, want?: Want): Results  needed when `search` is true
//   novel(key: string, next?: Next): Novel        needed unless it has no `lists` and no `search`
//   chapter(key: string): Node | string           the same, and not needed when every chapter has `text`, or the novel is a `file`
//   opened(address: string, page: Node): Opened | null     needed when `opened` is true. null: it doesn't know the page.
//                                                 `site.get`, `site.json` and `site.page` end the call there.

interface More { headers?: { [name: string]: string }; form?: { [name: string]: string | number }; json?: unknown; charset?: string }

declare const site: {
  readonly home: string;                        // the manifest's `site`, or the address the reader typed; no slash at the end
  get(url: string, more?: More): string;        // GET; POST when `form` or `json` is there
  json(url: string, more?: More): any;
  page(url: string, more?: More): Node;         // HTML, or XML such as Atom, RSS, OPDS. Never becomes a JavaScript string
  parse(html: string): Node;
  query(fields: { [name: string]: string | number | boolean | null | undefined }): string; // "a=1&b=%20"; null, undefined and "" are left out
};

interface Node {
  all(css: string): Node[];                     // below this node, in the order of the page
  one(css: string): Node | null;                // the first of them
  drop(css: string): Node;                      // takes them away; gives this node back
  readonly text: string;                        // spaces tidied
  readonly raw: string;                         // as it stands, <br> as "\n"
  readonly html: string;                        // with its own tag
  attr(name: string): string | null;
  link(name?: string): string | null;           // attribute (default "href") as a whole address
                                                // in `opened`, "#/" and "#!" parts stay; "" and another "#part" are null
}

declare class Gone extends Error {}             // throw: the site no longer has it
declare class Locked extends Error {}           // throw: only for members, or paid

/** Only in a connector with a `base`: what its manifest's `options` say. */
declare const options: any;
