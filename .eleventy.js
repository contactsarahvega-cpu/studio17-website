module.exports = function (eleventyConfig) {
  // Only .njk (pages) and .md (case studies) are turned into web pages.
  eleventyConfig.setTemplateFormats(["njk", "md"]);

  // Keep internal notes, briefs and strategy documents off the public website.
  eleventyConfig.ignores.add("*.md");
  eleventyConfig.ignores.add("studio17-phase1-package/**");
  eleventyConfig.ignores.add("docs/**");
  eleventyConfig.ignores.add("internal/**");
  eleventyConfig.ignores.add("cargo-compass/**");

  // Static assets: copied through untouched.
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("styles.css");
  eleventyConfig.addPassthroughCopy("site.js");
  eleventyConfig.addPassthroughCopy("admin/config.yml");

  // Case studies: one Markdown file per case study (added via the CMS).
  eleventyConfig.addCollection("caseStudies", function (collectionApi) {
    return collectionApi.getFilteredByGlob("content/case-studies/*.md").sort(function (a, b) {
      return (a.data.order || 0) - (b.data.order || 0);
    });
  });

  return {
    dir: {
      input: ".",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
};
