// Build-time values from Netlify. HEAD is the git branch being built, so the
// admin panel on a preview saves to that branch and the live one saves to main.
module.exports = {
  cmsBranch: process.env.HEAD || "main",
};
