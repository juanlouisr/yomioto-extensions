// Novels on a WordPress site, one category each and one post for a chapter. Only for sites whose author allows it.
// options: { language, novels: [{ key, title, category }], steps: { header, before, next } }, where category is the category's number.
// `steps` is for opened: selectors of the links under a post and of the two in them. A theme's own go by date over all posts, so
// name them only where that is the order of one novel. A post is read only when it links to its category by the novel's `title`.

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

// A page of the site as the reader opened it: a novel's category, or one chapter's post. A post is read only with `steps`.
function opened(address, page) {
  const listed = options.novels.find((n) => page.one("body.category-" + n.category));
  if (listed) {
    const chapters = page.all("article").flatMap((post) => {
      const a = post.one(".entry-title a");
      return a ? [{ key: a.link(), title: a.text, locked: post.one(".post-password-form") !== null }] : [];
    });
    return { novel: {
      title: listed.title, language: options.language, about: page.one(".archive-description, .taxonomy-description")?.text,
      link: address.replace(/\/page\/\d+\/?$/, "/"),
      chapters: chapters.reverse(),   // the newest post stands first
    } };
  }

  const steps = options.steps, text = page.one("body.single-post .entry-content");
  if (!steps || !text || !page.one(steps.header)) return null;
  const filed = page.all("a[rel~='category']");
  // Also with one novel: the site's news are posts too.
  const novel = options.novels.find(({ title }) => filed.some((a) => a.text === title));
  if (!novel) return null;
  if (text.one(".post-password-form")) throw new Locked();
  return {
    novel: { title: novel.title },
    chapter: { title: page.one(".entry-title").text, before: page.one(steps.before), next: page.one(steps.next), text },
  };
}
