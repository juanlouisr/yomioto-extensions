/* yomioto connector
{
  "format": 1,
  "id": "wikisource-fr",
  "name": "Wikisource",
  "about": "Novels and stories in French from Wikisource, the free library.",
  "version": 3,
  "languages": [
    "fr"
  ],
  "site": "https://fr.wikisource.org",
  "hosts": [
    "thumb.wikimedia.org",
    "upload.wikimedia.org"
  ],
  "lists": [
    {
      "id": "novels",
      "name": "Romans"
    },
    {
      "id": "stories",
      "name": "Nouvelles"
    },
    {
      "id": "tales",
      "name": "Contes"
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
          "name": "Tous"
        },
        {
          "id": "adventure",
          "name": "Aventures"
        },
        {
          "id": "historical",
          "name": "Historiques"
        },
        {
          "id": "detective",
          "name": "Policiers"
        },
        {
          "id": "science-fiction",
          "name": "Science-fiction"
        },
        {
          "id": "romance",
          "name": "Amour"
        },
        {
          "id": "fantastic",
          "name": "Fantastiques"
        }
      ]
    }
  ],
  "rights": "In the public domain or under CC BY-SA 4.0, from Wikisource. Not every text is free in every country.",
  "opened": true,
  "base": "mediawiki",
  "options": {
    "language": "fr",
    "steps": { "header": "#headertemplate", "before": "#headerprevious a", "next": "#headernext a" },
    "whole": "Texte entier",
    "categories": {
      "novels": "Catégorie:Romans",
      "adventure": "Catégorie:Romans d’aventures",
      "historical": "Catégorie:Romans historiques",
      "detective": "Catégorie:Romans policiers",
      "science-fiction": "Catégorie:Romans de science-fiction",
      "romance": "Catégorie:Romans d’amour",
      "fantastic": "Catégorie:Romans fantastiques",
      "stories": "Catégorie:Nouvelles",
      "tales": "Catégorie:Contes"
    },
    "drop": ".ws-header, .ws-footer, #headerContainer, #footerContainer, .ws-noexport, .ws-pagenum, .mw-editsection, .reference, .licenseContainer, .licensetpl, .PageNumber, .hiddenStructure, a[href$='.ogg']"
  }
}
*/
