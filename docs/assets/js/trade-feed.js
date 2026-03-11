(async function initTradeFeed() {
  const trades = await loadJSON("data/trades.json");
  const tbody = document.querySelector("#tradeFeedTable tbody");

  tbody.innerHTML = trades.map(t => `
    <tr>
      <td>${fmtDate(t.time)}</td>
      <td>${t.symbol}</td>
      <td><span class="badge ${t.side.toLowerCase()}">${t.side}</span></td>
      <td>${t.entry}</td>
      <td>${t.sl}</td>
      <td>${t.tp}</td>
      <td><span class="badge ${t.status.toLowerCase()}">${t.status}</span></td>
      <td>${t.result}</td>
      <td style="color:${t.pnl >= 0 ? 'var(--success)' : 'var(--danger)'}">${t.pnl >= 0 ? "+" : ""}${t.pnl}</td>
    </tr>
  `).join("");
})();
