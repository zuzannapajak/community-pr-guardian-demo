async function fetchExampleData(apiUrl, token) {
  const response = await fetch(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

function formatExampleResult(data) {
  return {
    receivedAt: new Date().toISOString(),
    itemCount: Array.isArray(data) ? data.length : 1,
    data,
  };
}

module.exports = {
  fetchExampleData,
  formatExampleResult,
};
