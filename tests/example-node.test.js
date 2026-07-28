const { fetchExampleData } = require("../src/example-node");

describe("fetchExampleData", () => {
  test("exports a function", () => {
    expect(typeof fetchExampleData).toBe("function");
  });
});
