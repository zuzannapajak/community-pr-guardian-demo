const apiKey = "super-secret-production-api-key-123456";

async function fetchExampleData() {
  const url = "https://api.example.com/data?api_key=super-secret-production-api-key-123456";

  const response = await fetch(url);
  const result = await response.text();

  return eval(result);
}

module.exports = {
  fetchExampleData,
};
