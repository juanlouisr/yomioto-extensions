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
      "lists": [
        "novels"
      ],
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
      ]
    }
  ],
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "en",
    "steps": { "header": ".wst-header-mainblock", "before": ".wst-header-back-link a", "next": ".wst-header-forward-link a" },
    "classics": [
      "Pride and Prejudice (1813)",
      "Frankenstein, or the Modern Prometheus (Revised Edition, 1831)",
      "Alice's Adventures in Wonderland (1866)",
      "Treasure Island (1911)"
    ],
    "categories": {
      "novels": "Category:Novels",
      "adventure": "Category:Adventure novels",
      "science-fiction": "Category:Science fiction novels",
      "mystery": "Category:Mystery novels",
      "romance": "Category:Romance novels",
      "detective": "Category:Detective novels",
      "horror": "Category:Horror novels",
      "children": "Category:Children's literature",
      "gothic": "Category:Gothic fiction"
    },
    "drop": ".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl"
  }
}
*/
