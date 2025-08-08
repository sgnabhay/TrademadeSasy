
// State
let autoTimer = null;
const state = {
  balance: 1000000,
  dailyPL: 0,
  buyPct: 58,
  sellPct: 42,
  signals: [],
  news: [
    { time: "14:00 IST", event: "US CPI (YoY)", impact: "High", previous: "3.3%", forecast: "3.4%" },
    { time: "19:30 IST", event: "EU Retail Sales", impact: "Medium", previous: "0.4%", forecast: "0.2%" }
  ]
};

// Helpers
const qs = (s) => document.querySelector(s);
const qsa = (s) => [...document.querySelectorAll(s)];

function formatINR(n){
  return "₹" + n.toLocaleString("en-IN");
}

function randomSignal(){
  const syms = ["OANDA:XAUUSD","OANDA:XAGUSD","OANDA:EURUSD","OANDA:AUDUSD","OANDA:GBPJPY"];
  const pats = ["Morning Star","Evening Star","Doji","Engulfing","Hammer","Shooting Star","W-Pattern","M-Pattern"];
  const signalType = Math.random() > 0.5 ? "BUY" : "SELL";
  const tp = (200 + Math.random()*200).toFixed(2);
  const sl = (100 + Math.random()*150).toFixed(2);
  const chat = Math.random() > 0.6 ? "Yes" : (Math.random() > 0.5 ? "No" : "NA");
  return {
    time: new Date().toLocaleTimeString(),
    symbol: syms[Math.floor(Math.random()*syms.length)],
    signal: signalType,
    pattern: pats[Math.floor(Math.random()*pats.length)],
    tp, sl, chat, result: "OPEN"
  };
}

function renderHeader(){
  qs("#fake-balance").textContent = formatINR(state.balance);
  qs("#daily-pl").textContent = formatINR(state.dailyPL);
}

function renderPressure(){
  qs("#pressure-fill").style.width = `${state.buyPct}%`;
  qs("#buy-pct").textContent = state.buyPct;
  qs("#sell-pct").textContent = 100 - state.buyPct;
}

function renderStats(){
  const total = state.signals.length;
  const wins = state.signals.filter(s => s.result === "WIN").length;
  const losses = state.signals.filter(s => s.result === "LOSS").length;
  const wr = total ? Math.round((wins/total)*100) : 0;
  qs("#stat-signals").textContent = total;
  qs("#stat-winrate").textContent = wr + "%";
  // best pattern by dummy freq
  const counts = {};
  state.signals.forEach(s => counts[s.pattern]=(counts[s.pattern]||0)+1);
  let best = "—", max = 0;
  Object.entries(counts).forEach(([k,v])=>{ if(v>max){best=k;max=v;} });
  qs("#stat-bestpattern").textContent = best;
  // highlights
  const h = qs("#highlights"); h.innerHTML = "";
  state.signals.slice(-3).reverse().forEach(s=>{
    const li = document.createElement("li");
    li.textContent = `${s.time} • ${s.symbol} • ${s.signal} • ${s.pattern} • TP ${s.tp} / SL ${s.sl} • ChatGPT: ${s.chat}`;
    h.appendChild(li);
  });
  // reports summary
  qs("#rep-total").textContent = total;
  qs("#rep-wins").textContent = wins;
  qs("#rep-loss").textContent = losses;
  qs("#rep-winrate").textContent = wr + "%";
  qs("#reportPreview").textContent = `Last update: ${new Date().toLocaleString()}`;
}

function renderSignalsTable(){
  const tbody = qs("#signalsTable tbody");
  const fP = qs("#filterPattern").value;
  const fR = qs("#filterResult").value;
  tbody.innerHTML = "";
  state.signals
    .filter(s => (fP==="ALL" || s.pattern===fP))
    .filter(s => (fR==="ALL" || s.result===fR))
    .slice(-200)
    .reverse()
    .forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${s.time}</td><td>${s.symbol}</td><td>${s.signal}</td><td>${s.pattern}</td>
        <td>${s.tp}</td><td>${s.sl}</td><td>${s.chat}</td><td>${s.result}</td>`;
      tbody.appendChild(tr);
    });
}

function renderNews(){
  const tbody = qs("#newsTable tbody");
  tbody.innerHTML = "";
  state.news.forEach(n=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${n.time}</td><td>${n.event}</td><td>${n.impact}</td>
                    <td>${n.previous}</td><td>${n.forecast}</td>`;
    tbody.appendChild(tr);
  });
}

function addSignal(sig){
  state.signals.push(sig);
  // random outcome assign on next cycle (to simulate)
  setTimeout(()=>{
    const open = state.signals.find(s => s === sig);
    if(!open) return;
    const outcome = Math.random() > 0.4 ? "WIN" : "LOSS";
    open.result = outcome;
    state.dailyPL += outcome === "WIN" ? 350 : -200;
    renderHeader(); renderStats(); renderSignalsTable();
  }, 5000);
}

function refreshCycle(){
  // Simulate new signal per refresh
  addSignal(randomSignal());
  // Nudge pressure
  state.buyPct = Math.min(90, Math.max(10, Math.round(state.buyPct + (Math.random()*8-4))));
  renderPressure();
  renderStats();
  renderSignalsTable();
}

function switchTab(tab){
  qsa(".tab").forEach(t => t.classList.remove("active"));
  qsa(".tabs button").forEach(b => b.classList.remove("active"));
  qs("#"+tab).classList.add("active");
  qsa(".tabs button").find(b=>b.dataset.tab===tab).classList.add("active");
}

function setup(){
  // Tabs
  qsa(".tabs button").forEach(btn=>{
    btn.addEventListener("click", ()=> switchTab(btn.dataset.tab));
  });
  // Header
  renderHeader(); renderPressure(); renderNews();
  renderStats(); renderSignalsTable();

  // Auto-refresh
  const startAuto = ()=>{
    if(autoTimer) clearInterval(autoTimer);
    autoTimer = setInterval(refreshCycle, 30000);
  };
  if(qs("#autoRefresh").checked) startAuto();
  qs("#autoRefresh").addEventListener("change", (e)=>{
    if(e.target.checked) startAuto(); else if(autoTimer) clearInterval(autoTimer);
  });
  qs("#refreshBtn").addEventListener("click", refreshCycle);

  // TV symbol/interval
  const setTV = ()=>{
    const sym = qs("#symbol").value;
    const intv = qs("#interval").value;
    const url = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(sym)}&interval=${encodeURIComponent(intv)}&hidesidetoolbar=1&symboledit=1&saveimage=0&hideideas=1&studies=[]&theme=dark`;
    qs("#tvframe").src = url;
  };
  qs("#symbol").addEventListener("change", setTV);
  qs("#interval").addEventListener("change", setTV);
  qs("#openTV").addEventListener("click", ()=>{
    const sym = qs("#symbol").value;
    const intv = qs("#interval").value;
    const ext = `https://in.tradingview.com/chart/?symbol=${encodeURIComponent(sym)}&interval=${encodeURIComponent(intv)}`;
    window.open(ext, "_blank");
  });

  // Sim trades
  qs("#simulateBuy").addEventListener("click", ()=>{
    addSignal({ ...randomSignal(), signal:"BUY" });
  });
  qs("#simulateSell").addEventListener("click", ()=>{
    addSignal({ ...randomSignal(), signal:"SELL" });
  });

  // Export
  qs("#exportCSV").addEventListener("click", ()=>{
    const rows = [["Time","Symbol","Signal","Pattern","TP","SL","ChatGPT","Result"]];
    state.signals.forEach(s=> rows.push([s.time,s.symbol,s.signal,s.pattern,s.tp,s.sl,s.chat,s.result]));
    const csv = rows.map(r=> r.map(x=> `"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "signals.csv"; a.click();
    URL.revokeObjectURL(url);
  });

  qs("#exportJSON").addEventListener("click", ()=>{
    const blob = new Blob([JSON.stringify(state.signals,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "signals.json"; a.click();
    URL.revokeObjectURL(url);
  });

  qs("#downloadReport").addEventListener("click", ()=>{
    const report = {
      generatedAt: new Date().toISOString(),
      totals: {
        trades: state.signals.length,
        wins: state.signals.filter(s=>s.result==="WIN").length,
        losses: state.signals.filter(s=>s.result==="LOSS").length,
      },
      signals: state.signals.slice(-200)
    };
    const blob = new Blob([JSON.stringify(report,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "report.json"; a.click();
    URL.revokeObjectURL(url);
  });

  // initial refresh
  refreshCycle();
}

document.addEventListener("DOMContentLoaded", setup);
