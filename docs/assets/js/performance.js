(async function initPerformance() {
  const [stats, trades, openPositions] = await Promise.all([
    loadJSON("data/stats.json"),
    loadJSON("data/trades.json"),
    loadJSON("data/open_positions.json")
  ]);

  renderSummary(stats);
  renderEquityChart(stats.equity_curve || []);
  renderOpenPositions(openPositions);
  renderRecentTrades(trades.slice(0, 8));
})();

function renderSummary(stats) {
  const cards = [
    { label: "Starting Balance", value: fmtCurrency(stats.starting_balance) },
    { label: "Current Balance", value: fmtCurrency(stats.current_balance) },
    { label: "Monthly Return", value: fmtPct(stats.monthly_return_pct) },
    { label: "Win Rate", value: fmtPct(stats.win_rate_pct) },
    { label: "Total Trades", value: stats.total_trades },
    { label: "Open Trades", value: stats.open_trades },
    { label: "Closed Trades", value: stats.closed_trades }
  ];
  const root = document.getElementById("summaryCards");
  root.innerHTML = cards.map(c => `
    <article class="card">
      <div class="label">${c.label}</div>
      <div class="value">${c.value}</div>
    </article>
  `).join("");
}

function renderOpenPositions(list) {
  const root = document.getElementById("openPositions");
  if (!list.length) {
    root.innerHTML = `<p class="muted">No open positions.</p>`;
    return;
  }
  root.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Symbol</th><th>Side</th><th>Entry</th><th>SL</th><th>TP</th><th>Time</th></tr>
        </thead>
        <tbody>
          ${list.map(x => `
            <tr>
              <td>${x.symbol}</td>
              <td><span class="badge ${x.side.toLowerCase()}">${x.side}</span></td>
              <td>${x.entry}</td>
              <td>${x.sl}</td>
              <td>${x.tp}</td>
              <td>${fmtDate(x.time)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRecentTrades(list) {
  const tbody = document.querySelector("#recentTradesTable tbody");
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>${fmtDate(t.time)}</td>
      <td>${t.symbol}</td>
      <td><span class="badge ${t.side.toLowerCase()}">${t.side}</span></td>
      <td><span class="badge ${t.status.toLowerCase()}">${t.status}</span></td>
      <td>${t.result}</td>
      <td style="color:${t.pnl >= 0 ? 'var(--success)' : 'var(--danger)'}">${t.pnl >= 0 ? "+" : ""}${t.pnl}</td>
    </tr>
  `).join("");
}

/* Lightweight native canvas chart */
function renderEquityChart(points) {
  const canvas = document.getElementById("equityChart");
  const ctx = canvas.getContext("2d");
  const w = canvas.width = canvas.clientWidth * devicePixelRatio;
  const h = canvas.height = 110 * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);

  const width = canvas.clientWidth;
  const height = 110;
  const pad = 12;

  const values = points.map(p => p.balance);
  const min = Math.min(...values);
  const max = Math.max(...values);

  const x = i => pad + (i * (width - pad * 2)) / (points.length - 1 || 1);
  const y = v => height - pad - ((v - min) / ((max - min) || 1)) * (height - pad * 2);

  // bg line
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(37,48,74,.8)";
  ctx.beginPath();
  ctx.moveTo(0, height - 0.5);
  ctx.lineTo(width, height - 0.5);
  ctx.stroke();

  // curve
  ctx.strokeStyle = "#18d2c1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p, i) => i ? ctx.lineTo(x(i), y(p.balance)) : ctx.moveTo(x(i), y(p.balance)));
  ctx.stroke();

  // fill gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "rgba(24,210,193,.35)");
  grad.addColorStop(1, "rgba(24,210,193,0)");
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(pad, height - pad);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}
