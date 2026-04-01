// Dashboard page logic

document.addEventListener('DOMContentLoaded', () => {
  populateKPIs();
  drawEquityChart();
  drawWLChart();
  populateBacktestTable();
  populateJournalFeed();
  initTimeFilters();
});

function populateKPIs() {
  const backtests = DB.all('backtests');
  const journal = DB.all('journal').filter(j => j.type === 'trade');

  const totalPnl = backtests.reduce((s, b) => s + (b.netPnl || 0), 0)
                 + journal.reduce((s, j) => s + (j.pnl || 0), 0);

  const allWinRates = backtests.map(b => b.winRate).filter(Boolean);
  const avgWinRate = allWinRates.length ? allWinRates.reduce((a, b) => a + b, 0) / allWinRates.length : 0;

  const allPF = backtests.map(b => b.profitFactor).filter(Boolean);
  const avgPF = allPF.length ? allPF.reduce((a, b) => a + b, 0) / allPF.length : 0;

  const allRR = backtests.map(b => b.avgRR).filter(Boolean);
  const avgRR = allRR.length ? allRR.reduce((a, b) => a + b, 0) / allRR.length : 0;

  const allDD = backtests.map(b => b.maxDrawdown).filter(Boolean);
  const maxDD = allDD.length ? Math.max(...allDD) : 0;

  const totalTrades = backtests.reduce((s, b) => s + (b.totalTrades || 0), 0) + journal.length;

  const pnlEl = document.getElementById('kpi-pnl');
  if (pnlEl) {
    pnlEl.textContent = (totalPnl >= 0 ? '+' : '') + '$' + Math.abs(totalPnl).toLocaleString();
    pnlEl.className = 'kpi-value ' + (totalPnl >= 0 ? 'positive' : 'negative');
  }

  const wrEl = document.getElementById('kpi-wr');
  if (wrEl) wrEl.textContent = avgWinRate.toFixed(1) + '%';

  const pfEl = document.getElementById('kpi-pf');
  if (pfEl) pfEl.textContent = avgPF.toFixed(2);

  const rrEl = document.getElementById('kpi-rr');
  if (rrEl) rrEl.textContent = avgRR.toFixed(1) + 'R';

  const ddEl = document.getElementById('kpi-dd');
  if (ddEl) { ddEl.textContent = '-' + maxDD.toFixed(1) + '%'; ddEl.className = 'kpi-value negative'; }

  const trEl = document.getElementById('kpi-trades');
  if (trEl) trEl.textContent = totalTrades;
}

function drawEquityChart() {
  const ctx = document.getElementById('equityChart');
  if (!ctx) return;

  const labels = [];
  const btData = [];
  const liveData = [];

  let btEq = 50000, liveEq = 25000;
  const now = new Date();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

    btEq += (Math.random() - 0.38) * 800;
    liveEq += (Math.random() - 0.42) * 400;

    btData.push(Math.round(btEq));
    liveData.push(Math.round(liveEq));
  }

  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Backtest',
          data: btData,
          borderColor: '#00e5a0',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
          backgroundColor: 'rgba(0,229,160,0.05)',
        },
        {
          label: 'Live',
          data: liveData,
          borderColor: '#4d9fff',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
          backgroundColor: 'rgba(77,159,255,0.05)',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: false }, tooltip: {
        backgroundColor: '#13161c',
        borderColor: '#1f2535',
        borderWidth: 1,
        titleColor: '#6a7a91',
        bodyColor: '#d4dce8',
        titleFont: { family: "'IBM Plex Mono'" },
        bodyFont: { family: "'IBM Plex Mono'" },
        callbacks: {
          label: (ctx) => ' ' + ctx.dataset.label + ': $' + ctx.parsed.y.toLocaleString()
        }
      }},
      scales: {
        x: {
          grid: { color: '#1f2535', drawBorder: false },
          ticks: { color: '#3d4d60', font: { family: "'IBM Plex Mono'", size: 10 }, maxTicksLimit: 6 },
          border: { display: false }
        },
        y: {
          grid: { color: '#1f2535', drawBorder: false },
          ticks: {
            color: '#3d4d60',
            font: { family: "'IBM Plex Mono'", size: 10 },
            callback: v => '$' + (v/1000).toFixed(0) + 'k'
          },
          border: { display: false }
        }
      }
    }
  });
}

function drawWLChart() {
  const ctx = document.getElementById('wlChart');
  if (!ctx) return;

  const backtests = DB.all('backtests');
  let wins = 0, losses = 0;

  backtests.forEach(b => {
    if (b.winRate && b.totalTrades) {
      wins += Math.round(b.totalTrades * b.winRate / 100);
      losses += Math.round(b.totalTrades * (1 - b.winRate / 100));
    }
  });

  const journal = DB.all('journal').filter(j => j.type === 'trade');
  journal.forEach(j => {
    if (j.pnl > 0) wins++;
    else losses++;
  });

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Wins', 'Losses'],
      datasets: [{
        data: [wins, losses],
        backgroundColor: ['rgba(0,229,160,0.8)', 'rgba(255,77,109,0.7)'],
        borderColor: ['#00e5a0', '#ff4d6d'],
        borderWidth: 1,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#13161c',
          borderColor: '#1f2535',
          borderWidth: 1,
          titleColor: '#6a7a91',
          bodyColor: '#d4dce8',
          titleFont: { family: "'IBM Plex Mono'" },
          bodyFont: { family: "'IBM Plex Mono'" },
        }
      }
    }
  });

  // Center text hack via afterDraw plugin
  Chart.register({
    id: 'centerText',
    afterDraw(chart) {
      if (chart.canvas.id !== 'wlChart') return;
      const { ctx: c, chartArea: { left, top, right, bottom } } = chart;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      const total = wins + losses;
      const pct = total ? ((wins / total) * 100).toFixed(1) : '0';
      c.save();
      c.font = "500 20px 'IBM Plex Mono'";
      c.fillStyle = '#d4dce8';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(pct + '%', cx, cy - 8);
      c.font = "400 10px 'IBM Plex Mono'";
      c.fillStyle = '#3d4d60';
      c.fillText('WIN RATE', cx, cy + 12);
      c.restore();
    }
  });
}

function populateBacktestTable() {
  const tbody = document.getElementById('backtest-tbody');
  if (!tbody) return;

  const backtests = DB.all('backtests').slice(0, 6);

  if (!backtests.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No backtests yet. <a href="pages/backtest.html?new=1" style="color:var(--accent-green)">Create one →</a></td></tr>';
    return;
  }

  tbody.innerHTML = backtests.map(b => {
    const pnlClass = b.netPnl >= 0 ? 'positive' : 'negative';
    const pnlStr = (b.netPnl >= 0 ? '+' : '') + '$' + Math.abs(b.netPnl).toLocaleString();
    const statusMap = { complete: 'badge-green', 'in-progress': 'badge-amber', draft: 'badge-gray' };
    const statusLabel = { complete: 'DONE', 'in-progress': 'ACTIVE', draft: 'DRAFT' };
    return `<tr onclick="window.location='pages/backtest.html?id=${b.id}'" style="cursor:pointer">
      <td><span style="font-weight:500">${b.strategyName}</span></td>
      <td style="font-family:var(--mono);color:var(--accent-blue)">${b.symbol || '—'}</td>
      <td style="font-family:var(--mono);color:var(--text-muted)">${b.dateFrom ? b.dateFrom.slice(0,7) : ''}</td>
      <td style="font-family:var(--mono)">${b.totalTrades || 0}</td>
      <td style="font-family:var(--mono)">${(b.winRate || 0).toFixed(1)}%</td>
      <td style="font-family:var(--mono)">${(b.profitFactor || 0).toFixed(2)}</td>
      <td class="${pnlClass}" style="font-family:var(--mono);font-weight:500">${pnlStr}</td>
      <td><span class="badge ${statusMap[b.status] || 'badge-gray'}">${statusLabel[b.status] || b.status}</span></td>
    </tr>`;
  }).join('');
}

function populateJournalFeed() {
  const feed = document.getElementById('journal-feed');
  if (!feed) return;

  const entries = DB.all('journal').slice(0, 6);

  if (!entries.length) {
    feed.innerHTML = '<div class="empty-state">No journal entries yet.</div>';
    return;
  }

  feed.innerHTML = entries.map(e => {
    const pnlBadge = e.pnl != null
      ? `<span class="${e.pnl >= 0 ? 'positive' : 'negative'}" style="font-family:var(--mono);font-size:11px;font-weight:500">${e.pnl >= 0 ? '+' : ''}$${Math.abs(e.pnl).toLocaleString()}</span>`
      : '';
    const tags = (e.tags || []).slice(0, 3).map(t => `<span class="journal-tag">${t}</span>`).join('');
    return `<div class="journal-entry">
      <div class="journal-meta">
        <span class="journal-account">${e.accountName || 'Unknown'}</span>
        <div style="display:flex;gap:8px;align-items:center">${pnlBadge}<span class="journal-time">${timeAgo(e.createdAt)}</span></div>
      </div>
      ${e.symbol ? `<div style="font-family:var(--mono);font-size:11px;color:var(--text-secondary);margin-bottom:4px">${e.direction?.toUpperCase() || ''} ${e.symbol}</div>` : ''}
      <div class="journal-text">${(e.notes || '').slice(0, 100)}${(e.notes||'').length > 100 ? '…' : ''}</div>
      ${tags ? `<div class="journal-tags">${tags}</div>` : ''}
    </div>`;
  }).join('');
}

function initTimeFilters() {
  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}
