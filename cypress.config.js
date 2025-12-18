const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    supportFile: false, // Disabling support file for simplicity if not created
    setupNodeEvents(_on) {
      // implement node event listeners here
    },
    defaultCommandTimeout: 10000,
  },
});
