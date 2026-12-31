/* yomioto connector
{
  "format": 1,
  "id": "standard-ebooks",
  "name": "Standard Ebooks",
  "about": "The newest free ebooks from Standard Ebooks, carefully made from public-domain texts.",
  "version": 1,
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
    }
  ],
  "search": false,
  "server": false,
  "rights": "Public domain in the United States, from Standard Ebooks. Not every book is free in every country."
}
*/
// Only the newest books: their full catalogue is for those who support them.
const books = () => site.page("/feeds/atom/new-releases").all("entry");
const id = (entry) => entry.one("id").text;
const title = (entry) => entry.one("title").text;
const authors = (entry) => entry.all("author > name").map((name) => name.text);

function list() {
  return { novels: books().map((entry) => ({ key: id(entry), title: title(entry), author: authors(entry).join(", ") })) };
}

function novel(key) {
  const entry = books().find((e) => id(e) === key);
  if (!entry) throw new Gone();
  return {
    title: title(entry), authors: authors(entry), language: "en", about: entry.one("summary")?.text, link: key,
    // The first is the one made for all readers.
    file: entry.one("link[rel='enclosure'][href*='.epub']").link(),
  };
}
