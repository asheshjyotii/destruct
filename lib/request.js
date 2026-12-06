export async function request(url, body, signal) {
  const response = await fetch(url, {
    signal,
    ...(body === undefined ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "The request could not be completed. Please try again.");
  }
  return data;
}
