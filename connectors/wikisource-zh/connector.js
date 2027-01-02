/* yomioto connector
{
  "format": 1,
  "id": "wikisource-zh",
  "name": "維基文庫",
  "about": "Classics in Chinese from Wikisource, the free library.",
  "version": 4,
  "languages": [
    "zh-Hant"
  ],
  "site": "https://zh.wikisource.org",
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
      "name": "小說"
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
          "id": "chapters",
          "name": "章回小說"
        },
        {
          "id": "wuxia",
          "name": "武俠小說"
        },
        {
          "id": "cases",
          "name": "公案小說"
        },
        {
          "id": "notes",
          "name": "筆記小說"
        }
      ]
    }
  ],
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "zh-Hant",
    "steps": { "header": "#headerContainer", "before": "#headerContainer td:nth-child(2) a", "next": "#headerContainer td:nth-child(4) a" },
    "classics": [
      "西遊記",
      "紅樓夢",
      "三國演義",
      "水滸傳 (120回本)",
      "聊齋志異",
      "儒林外史"
    ],
    "categories": {
      "novels": "Category:章回小說",
      "wuxia": "Category:武俠小說",
      "cases": "Category:公案小說",
      "notes": "Category:筆記小說",
      "chapters": "Category:章回小說"
    },
    "drop": ".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl"
  }
}
*/
