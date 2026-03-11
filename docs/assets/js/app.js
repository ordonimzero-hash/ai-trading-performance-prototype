document.getElementById("year")?.append(new Date().getFullYear());

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed loading ${path}`);
  return res.json();
}

function fmtCurrency(num) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(num);
}

function fmtPct(num) {
  return `${Number(num).toFixed(2)}%`;
}

function fmtDate(iso) {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
