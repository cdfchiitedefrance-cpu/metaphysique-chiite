import markdownIt from "markdown-it";

export default function (eleventyConfig) {
  const md = markdownIt({ html: true, linkify: true, typographer: false });
  eleventyConfig.setLibrary("md", md);

  // Filtres
  eleventyConfig.addFilter("md", (s) => (s ? md.render(String(s)) : ""));
  eleventyConfig.addFilter("lecture", (html) => {
    const mots = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(mots / 200));
  });
  eleventyConfig.addFilter("dateFr", (d) =>
    new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("iso", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("trouver", (liste, id) => (liste || []).find((x) => x.id === id) || (liste || [])[0]);
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v ?? "").replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("plain", (s) => String(s || "").replace(/[\r\n]+/g, " ").trim());

  // Analyses publiées (les brouillons sont exclus), de la plus récente à la plus ancienne
  eleventyConfig.addCollection("analyses", (api) =>
    api
      .getFilteredByGlob("src/analyses/*.md")
      .filter((p) => !p.data.brouillon)
      .sort((a, b) => b.date - a.date)
  );

  eleventyConfig.ignores.add("src/admin/**");
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "src/admin": "admin", "src/images": "images" });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: false,
  };
}
