// TradeLog Storage Layer — all data lives in localStorage

const DB = {
  get: (key) => { try { return JSON.parse(localStorage.getItem('tl_' + key) || 'null'); } catch { return null; } },
  set: (key, val) => { localStorage.setItem('tl_' + key, JSON.stringify(val)); },
  push: (key, item) => {
    const arr = DB.get(key) || [];
    item.id = item.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    item.createdAt = item.createdAt || new Date().toISOString();
    arr.unshift(item);
    DB.set(key, arr);
    return item;
  },
  update: (key, id, patch) => {
    const arr = DB.get(key) || [];
    const idx = arr.findIndex(x => x.id === id);
    if (idx !== -1) { arr[idx] = { ...arr[idx], ...patch, updatedAt: new Date().toISOString() }; DB.set(key, arr); }
    return arr[idx];
  },
  remove: (key, id) => {
    const arr = (DB.get(key) || []).filter(x => x.id !== id);
    DB.set(key, arr);
  },
  all: (key) => DB.get(key) || [],
};

// ── SEED DATA (first run only) ──
function seedIfEmpty() {
  if (DB.get('seeded')) return;

  const strategies = [
    { id: 's1', name: 'Breakout Momentum', description: 'High-volume breakouts above key levels', markets: ['Stocks'], timeframe: '15m', status: 'active' },
    { id: 's2', name: 'VWAP Reversion', description: 'Mean reversion to VWAP intraday', markets: ['Futures'], timeframe: '5m', status: 'active' },
    { id: 's3', name: 'Opening Range', description: 'ORB first 30 mins, trade breakout', markets: ['Futures', 'Stocks'], timeframe: '30m', status: 'testing' },
  ];
  DB.set('strategies', strategies);

  const backtests = [
    { id: 'b1', strategyId: 's1', strategyName: 'Breakout Momentum', symbol: 'ES1!', timeframe: '15m', dateFrom: '2024-01-01', dateTo: '2024-12-31', initialCapital: 50000, finalCapital: 61200, totalTrades: 48, winRate: 66.7, profitFactor: 1.94, maxDrawdown: 5.8, avgRR: 2.4, netPnl: 11200, notes: 'Strong on trending days, avoid chop.', status: 'complete', rating: 4, tags: ['breakout', 'momentum', 'ES'], images: [], createdAt: '2025-01-10T09:00:00Z' },
    { id: 'b2', strategyId: 's2', strategyName: 'VWAP Reversion', symbol: 'NQ1!', timeframe: '5m', dateFrom: '2024-06-01', dateTo: '2024-12-31', initialCapital: 25000, finalCapital: 28900, totalTrades: 62, winRate: 58.1, profitFactor: 1.62, maxDrawdown: 7.2, avgRR: 1.8, netPnl: 3900, notes: 'Works well in range-bound days. Struggles in strong trend.', status: 'complete', rating: 3, tags: ['vwap', 'reversion', 'NQ'], images: [], createdAt: '2025-02-01T10:00:00Z' },
    { id: 'b3', strategyId: 's3', strategyName: 'Opening Range', symbol: 'SPY', timeframe: '30m', dateFrom: '2024-09-01', dateTo: '2025-01-31', initialCapital: 30000, finalCapital: 32100, totalTrades: 38, winRate: 52.6, profitFactor: 1.31, maxDrawdown: 9.4, avgRR: 2.1, netPnl: 2100, notes: 'Needs more data. Promising but drawdown is high.', status: 'in-progress', rating: 2, tags: ['ORB', 'opening', 'SPY'], images: [], createdAt: '2025-03-01T08:00:00Z' },
  ];
  DB.set('backtests', backtests);

  const accounts = [
    { id: 'a1', name: 'Main Funded', broker: 'Topstep', type: 'funded', balance: 51200, startBalance: 50000, currency: 'USD', active: true, color: '#00e5a0' },
    { id: 'a2', name: 'Personal IB', broker: 'Interactive Brokers', type: 'live', balance: 28450, startBalance: 25000, currency: 'USD', active: true, color: '#4d9fff' },
    { id: 'a3', name: 'Paper Trading', broker: 'ThinkorSwim', type: 'paper', balance: 100000, startBalance: 100000, currency: 'USD', active: true, color: '#a78bfa' },
  ];
  DB.set('accounts', accounts);

  const journal = [
    { id: 'j1', accountId: 'a1', accountName: 'Main Funded', date: new Date().toISOString(), type: 'trade', symbol: 'ES1!', direction: 'long', entry: 5412.25, exit: 5428.50, size: 1, pnl: 812.50, notes: 'Clean ORB break at 9:30 open. Held for full target.', emotion: 'confident', grade: 'A', tags: ['ORB', 'clean setup'], images: [], createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'j2', accountId: 'a2', accountName: 'Personal IB', date: new Date(Date.now() - 86400000).toISOString(), type: 'note', symbol: '', notes: 'Market very choppy today. Fed minutes tomorrow — will reduce size or sit out.', emotion: 'cautious', grade: '', tags: ['fed', 'risk-management'], images: [], createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'j3', accountId: 'a1', accountName: 'Main Funded', date: new Date(Date.now() - 172800000).toISOString(), type: 'trade', symbol: 'NQ1!', direction: 'short', entry: 19850, exit: 19780, size: 1, pnl: 1400, notes: 'VWAP reject at highs. Beautiful entry, target hit.', emotion: 'calm', grade: 'A+', tags: ['VWAP', 'short'], images: [], createdAt: new Date(Date.now() - 172800000).toISOString() },
  ];
  DB.set('journal', journal);

  DB.set('seeded', true);
}

seedIfEmpty();

// ── HELPERS ──
function formatCurrency(n) {
  if (n === undefined || n === null) return '—';
  const abs = Math.abs(n);
  const str = abs >= 1000 ? '$' + (abs/1000).toFixed(1) + 'k' : '$' + abs.toFixed(0);
  return (n < 0 ? '-' : '+') + str;
}

function formatPct(n) {
  if (n === undefined || n === null) return '—';
  return (n > 0 ? '+' : '') + n.toFixed(1) + '%';
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.floor(h / 24) + 'd ago';
}
