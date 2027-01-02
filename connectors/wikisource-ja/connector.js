/* yomioto connector
{
  "format": 1,
  "id": "wikisource-ja",
  "name": "ウィキソース",
  "about": "Classics in Japanese from Wikisource, the free library.",
  "version": 4,
  "languages": [
    "ja"
  ],
  "site": "https://ja.wikisource.org",
  "hosts": [
    "thumb.wikimedia.org",
    "upload.wikimedia.org"
  ],
  "lists": [
    {
      "id": "classics",
      "name": "Classics"
    },
    {
      "id": "novels",
      "name": "日本の小説"
    }
  ],
  "search": true,
  "filters": [
    {
      "id": "genre",
      "name": "Genre",
      "lists": [
        "novels"
      ],
      "options": [
        {
          "id": "all",
          "name": "日本の小説"
        },
        {
          "id": "children",
          "name": "児童文学"
        }
      ]
    }
  ],
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "ja",
    "steps": { "header": "#navigationHeader", "before": "#navigationHeader p[style*='float:left'] a", "next": "#navigationHeader p[style*='float:right'] a" },
    "classics": [
      "半七捕物帳 第一巻",
      "半七捕物帳 第二巻",
      "半七捕物帳 第三巻",
      "中国怪奇小説集"
    ],
    "categories": {
      "novels": "Category:日本の小説",
      "children": "Category:児童文学"
    },
    "drop": "div[style*='#fafaff'], #navigationHeader, #plainSister, .navbox, .ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl"
  }
}
*/
