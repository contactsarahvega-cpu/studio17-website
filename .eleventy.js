module.exports = function (eleventyConfig) {
  // Only .njk (templates) and .md (case studies) are processed as input --
  // this leaves the original .html files alone so they can be diffed
  // against the new build output before being removed.
  eleventyConfig.setTemplateFormats(["njk", "md"]);

  // Static assets: copied through untouched, same paths as today.
  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("styles.css");
  eleventyConfig.addPassthroughCopy("site.js");
  eleventyConfig.addPassthroughCopy("admin");

  // Case studies: one Markdown file per case study (added later via the CMS).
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
