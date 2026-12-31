// Novels on a WordPress site, one category each and one post for a chapter. Only for sites whose author allows it.
// options: { language, novels: [{ key, title, category }] }, where category is the category's number.

const POSTS = "/wp-json/wp/v2/posts";

const found = (key) => {
  const wanted = options.novels.find((n) => n.key === key);
  if (!wanted) throw new Gone();
  return wanted;
};

function list() {
  return { novels: options.novels.map(({ key, title }) => ({ key, title })) };
}

function novel(key, next) {
  const { title, category } = found(key);
  const offset = next ?? 0;
  // By offset, not by page number: WordPress answers a page past the last one with an error.
  const posts = site.json(POSTS + "?" + site.query({
    categories: category, orderby: "date", order: "asc", per_page: 100, offset: offset || null, _fields: "id,title,content.protected",
  }));
  // A title comes as HTML, with its entities. All are read at once: a visit may only parse a few pages.
  const titles = site.parse(posts.map((post) => "<x>" + post.title.rendered + "</x>").join("")).all("x");
  return {
    title, language: options.language, link: "/?cat=" + category,
    chapters: posts.map((post, i) => ({ key: String(post.id), title: titles[i].text, locked: post.content?.protected })),
    next: posts.length === 100 ? offset + 100 : undefined,
  };
}

function chapter(key) {
  const post = site.json(POSTS + "/" + encodeURIComponent(key) + "?_fields=id,title,content");
  if (post.content.protected) throw new Locked();
  return post.content.rendered;
}
