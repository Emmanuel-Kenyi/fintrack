export function formatMoney(value, currency = "UGX") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "UGX" || currency === "SSP" ? 0 : 2,
  }).format(Number(value || 0));
}

export function unwrapList(response) {
  const data = response.data;
  return Array.isArray(data) ? data : data.results || [];
}

export function apiError(error) {
  const data = error.response?.data;
  if (!data) return "Something went wrong.";
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
    .join(" ");
}
