/* yomioto connector
{
  "format": 1,
  "id": "wikisource-es",
  "name": "Wikisource",
  "about": "Novels and stories in Spanish from Wikisource, the free library.",
  "version": 3,
  "languages": [
    "es"
  ],
  "site": "https://es.wikisource.org",
  "hosts": [
    "thumb.wikimedia.org",
    "upload.wikimedia.org"
  ],
  "lists": [
    {
      "id": "novels",
      "name": "Novelas"
    },
    {
      "id": "stories",
      "name": "Cuentos"
    }
  ],
  "search": true,
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "es",
    "steps": { "header": "#headertemplate", "before": "#headerprevious a", "next": "#headernext a" },
    "categories": {
      "novels": "Categoría:Novelas",
      "stories": "Categoría:Cuentos"
    },
    "drop": ".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl, .PageNumber, .hiddenStructure, a[href$='.ogg']"
  }
}
*/
