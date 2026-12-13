export default {
  layout: "article.njk",
  eleventyComputed: {
    permalink: (data) => (data.brouillon ? false : `/analyses/${data.page.fileSlug}/`),
  },
};
