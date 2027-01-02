/* yomioto connector
{
  "format": 1,
  "id": "wikisource-it",
  "name": "Wikisource",
  "about": "Novels and stories in Italian from Wikisource, the free library.",
  "version": 3,
  "languages": [
    "it"
  ],
  "site": "https://it.wikisource.org",
  "hosts": [
    "thumb.wikimedia.org",
    "upload.wikimedia.org"
  ],
  "lists": [
    {
      "id": "novels",
      "name": "Romanzi"
    },
    {
      "id": "short-novels",
      "name": "Novelle"
    },
    {
      "id": "stories",
      "name": "Racconti"
    }
  ],
  "search": true,
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "it",
    "steps": { "header": "#barra_navigazione", "before": ".capitoloPrec a", "next": ".capitoloSucc a" },
    "categories": {
      "novels": "Categoria:Romanzi",
      "short-novels": "Categoria:Novelle",
      "stories": "Categoria:Racconti"
    },
    "drop": ".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl, .PageNumber, .hiddenStructure, a[href$='.ogg']"
  }
}
*/
