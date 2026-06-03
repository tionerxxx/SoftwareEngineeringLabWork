module.exports = {
  testMatch: [
   "**/tests/**/*.js",
   "**/?(*.)+(spec|test).js"
  ],
  testPathIgnorePatterns: ["/node_modules/"],
  verbose: true,
  testEnvironment: "node"
};