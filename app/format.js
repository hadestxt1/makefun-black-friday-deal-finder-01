// Small formatting helpers for the deal board: money, discounts and dates.
// Kept apart from the views so the numbers are computed in exactly one place.

export function money(n) {
  return "$" + Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function saved(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function checkedLabel(iso) {
  const when = new Date(iso);
  return (
    when.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC"
  );
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
}
