(() => {
const $ = (s, r = document) => r.querySelector(s), NS = "http://www.w3.org/2000/svg", root = document.documentElement;
const B = window.BOOKS, ORDER = ["COMB1", "COMB2", "COMB3", "ROTH"];
const el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
const pl = (v, d = 1) => { const t = Math.abs(v).toFixed(d); return (v < 0 && +t ? "\u2212" : "") + t + "%"; }, pct = (v, d = 1) => (v > 0 && +v.toFixed(d) ? "+" : "") + pl(v, d);
const money = v => "$" + (v >= 1e6 ? (v / 1e6).toFixed(v >= 1e8 ? 0 : 1) + "M" : v >= 1e3 ? Math.round(v / 1e3) + "K" : v.toFixed(0));
const num = s => parseFloat(String(s).replace(/[$,%]/g, "")), nice = s => new Date(s + "T12:00").toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
const tb = $("#theme"); if (tb) tb.onclick = () => { const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches; root.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {} };

/* ---------- index cards ---------- */
const cards = $("#cards");
if (cards) for (const id of ORDER) {
  const b = B[id], a = document.createElement("a"); a.className = "card"; a.href = "book.html?b=" + id;
  const v = b.w.eq.map(Math.log), lo = Math.min(...v), hi = Math.max(...v), W = 440, H = 84;
  const p = v.map((y, i) => (i ? "L" : "M") + (i / (v.length - 1) * W).toFixed(1) + " " + (H - 3 - (y - lo) / (hi - lo) * (H - 6)).toFixed(1)).join("");
  a.innerHTML = `<h3>${b.title}</h3><p>${b.tag}</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${b.title} backtest: growth of $100,000 to ${money(b.w.eq.at(-1))}, ${nice(b.start)} to ${nice(b.end)}, log scale"><path d="${p}L${W} ${H}L0 ${H}Z" fill="var(--wash)"/><path d="${p}" fill="none" stroke="var(--s1)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
  <div class="nums"><div><span>Annual return<br>backtest</span><b>${num(b.stats["Compounding Annual Return"]).toFixed(1)}%</b></div><div><span>Max drawdown<br>backtest</span><b>${num(b.stats.Drawdown).toFixed(1)}%</b></div><div><span>Sharpe<br>backtest</span><b>${num(b.stats["Sharpe Ratio"]).toFixed(2)}</b></div><div><span>Live so far<br>real money</span><b>${b.live ? pct(b.live.ret) : "Pending"}</b></div></div>`;
  cards.append(a);
}
const host = $("#book"); if (!host) return;

/* ---------- time-series chart ---------- */
function ticks(lo, hi, n = 5) { const s = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(s)), k = [1, 2, 2.5, 5, 10].find(x => x * m >= s) * m, o = []; for (let v = Math.ceil(lo / k - 1e-9) * k; v <= hi + k * 1e-6; v += k) o.push(Math.abs(v) < 1e-9 ? 0 : v); return o; }
function chart(box, o) { // o: dates, series[{name,v,color,wash,w}], h, fmt, log, zero
  const panel = box.closest(".panel"), tip = $(".tip", panel) || panel.appendChild(Object.assign(document.createElement("div"), { className: "tip" }));
  const W = Math.max(280, box.clientWidth), H = o.h || 200, L = 54, R = 8, T = 8, Bm = 24, n = o.dates.length, f = o.log ? Math.log10 : x => x;
  const last1 = a => { let k = a.length - 1; while (k > 0 && a[k] == null) k--; return k; }, ft = v => v == null ? "no data" : o.fmt(v);
  let all = o.series.flatMap(s => s.v).filter(v => v != null), lo = Math.min(...all), hi = Math.max(...all); if (o.zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
  let tk; if (o.log && hi / lo < 2) tk = ticks(lo, hi, 5); else if (o.log) { tk = []; for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) for (const m of (hi / lo > 60 ? [1] : hi / lo > 8 ? [1, 3] : [1, 1.5, 2, 3, 5, 7])) { const v = m * 10 ** e; if (v >= lo * .98 && v <= hi * 1.02) tk.push(v); } } else tk = ticks(lo, hi, H < 180 ? 4 : 5);
  if (!o.log) { const pad = (hi - lo) * .04; if (hi !== 0) hi += pad; if (lo !== 0) lo -= pad; }
  const X = i => L + i / (n - 1) * (W - L - R), Y = v => T + (f(hi) - f(v)) / (f(hi) - f(lo)) * (H - T - Bm);
  const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${o.label}, ${nice(o.dates[0])} to ${nice(o.dates[n - 1])}. Last value: ${o.series.map(s => s.name + " " + ft(s.v[last1(s.v)]) + (last1(s.v) < n - 1 ? " on " + nice(o.dates[last1(s.v)]) : "")).join(", ")}.` });
  for (const v of tk) { svg.append(el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "var(--grid)" }), el("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end" }, o.fmt(v, 1))); }
  const span = (new Date(o.dates[n - 1]) - new Date(o.dates[0])) / 864e5, mon = span < 800; let last = null, lx = -99;
  o.dates.forEach((d, i) => { const k = mon ? d.slice(0, 7) : d.slice(0, 4); if (k !== last && last !== null && X(i) - lx > 58 && X(i) < W - 24) { svg.append(el("text", { x: X(i), y: H - 6, "text-anchor": "middle" }, mon ? new Date(d + "T12:00").toLocaleDateString("en-US", { month: "short" }) + " \u2019" + d.slice(2, 4) : k)); lx = X(i); } last = k; });
  if (o.zero) svg.append(el("line", { x1: L, x2: W - R, y1: Y(0), y2: Y(0), stroke: "var(--ctx)" }));
  for (const s of o.series) { const p = s.v.map((v, i) => v == null ? "" : (i && s.v[i - 1] != null ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join(""); if (!p) continue; if (s.wash) { const y0 = Y(o.zero ? 0 : (o.log ? lo : lo)).toFixed(1); svg.append(el("path", { d: `${p}L${X(last1(s.v)).toFixed(1)} ${y0}L${L} ${y0}Z`, fill: s.wash })); } svg.append(el("path", { d: p, fill: "none", stroke: s.color, "stroke-width": s.w || 2, "stroke-linejoin": "round", "stroke-linecap": "round" })); }
  const cur = el("line", { y1: T, y2: H - Bm, stroke: "var(--ctx)", opacity: 0 }), dots = o.series.map(s => el("circle", { r: 4, fill: s.color, stroke: "var(--surface)", "stroke-width": 2, opacity: 0 })); svg.append(cur, ...dots);
  const show = i => { cur.setAttribute("x1", X(i)); cur.setAttribute("x2", X(i)); cur.setAttribute("opacity", 1); o.series.forEach((s, k) => { if (s.v[i] == null) return dots[k].setAttribute("opacity", 0); dots[k].setAttribute("cx", X(i)); dots[k].setAttribute("cy", Y(s.v[i])); dots[k].setAttribute("opacity", 1); }); };
  const hide = () => { cur.setAttribute("opacity", 0); dots.forEach(d => d.setAttribute("opacity", 0)); tip.style.opacity = 0; };
  svg.addEventListener("pointermove", e => { const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - L) / (W - L - R) * (n - 1)))); (o.group || [{ show, hide }]).forEach(g => g.show(i)); tip.innerHTML = nice(o.dates[i]) + o.series.map(s => `<br>${s.name}: ${ft(s.v[i])}`).join(""); const pr = panel.getBoundingClientRect(), x = r.left - pr.left + X(i); tip.style.left = Math.max(4, x + 14 + tip.offsetWidth > pr.width ? x - 14 - tip.offsetWidth : x + 14) + "px"; tip.style.top = r.top - pr.top + 10 + "px"; tip.style.opacity = 1; });
  svg.addEventListener("pointerleave", () => { (o.group || [{ hide }]).forEach(g => g.hide()); tip.style.opacity = 0; });
  box.replaceChildren(svg); if (o.group) o.group.push({ show, hide });
}
const legend = a => `<div class="legend">${a.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
const panel = (id, t, s, lg = "", foot = "") => `<div class="panel"><header><h3>${t}</h3><p>${s}</p>${lg}</header><div class="chart" id="${id}"></div>${foot ? `<p class="note foot">${foot}</p>` : ""}</div>`;
const GROWTH = "Assumes every gain is reinvested and that order size never moves prices. At large amounts that isn't realistic, so look at the yearly return and drawdown, not the dollar value.";

/* ---------- heat map + annual ---------- */
function heat(m) {
  const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], ys = [...new Set(Object.keys(m).map(k => k.slice(0, 4)))].reverse();
  const c = (v, cap) => { const p = Math.round(Math.min(1, Math.abs(v) / cap) * 62); return `background:color-mix(in oklab, ${v >= 0 ? "#257de0" : "#ec4647"} ${p}%, var(--mid))`; };
  const few = ys.length === 1, on = M.map((_, i) => !few || m[`${ys[0]}-${String(i + 1).padStart(2, "0")}`] != null);   // one year only: leave out the months before the start
  return `<div class="scroll"><table class="heat${few ? " few" : ""}"><thead><tr><th scope="col">Year</th>${M.filter((_, i) => on[i]).map(x => `<th scope="col">${x}</th>`).join("")}<th scope="col">${few ? "Total" : "Year total"}</th></tr></thead><tbody>${ys.map(y => { let t = 1; const r = M.map((_, i) => { const v = m[`${y}-${String(i + 1).padStart(2, "0")}`]; if (!on[i]) return ""; if (v == null) return "<td></td>"; t *= 1 + v / 100; return `<td style="${c(v, 10)}">${pl(v)}</td>`; }).join(""); t = 100 * (t - 1); return `<tr><th scope="row">${y}</th>${r}<td class="y" style="${c(t, 60)}">${pl(t)}</td></tr>`; }).join("")}</tbody></table></div>`;
}
const annual = m => { const o = {}; for (const k in m) { const y = k.slice(0, 4); o[y] = (o[y] ?? 1) * (1 + m[k] / 100); } for (const y in o) o[y] = 100 * (o[y] - 1); return o; };
function bars(box, a, s) {
  const ys = Object.keys(a), pn = box.closest(".panel"), tip = $(".tip", pn) || pn.appendChild(Object.assign(document.createElement("div"), { className: "tip" })), W = Math.max(280, box.clientWidth), H = 240, L = 54, R = 8, T = 10, Bm = 24, all = [...Object.values(a), ...ys.map(y => s[y] ?? 0), 0];
  let lo = Math.min(...all), hi = Math.max(...all) * 1.04; if (lo < 0) lo *= 1.1; const Y = v => T + (hi - v) / (hi - lo) * (H - T - Bm), bw = (W - L - R) / ys.length, w = Math.min(24, Math.max(3, bw / 2 - 3));
  const svg = el("svg", { width: W, height: H, role: "img", "aria-label": "Calendar-year returns, portfolio and S&P 500 ETF: " + ys.map(y => `${y} ${pct(a[y])} and ${pct(s[y] ?? 0)}`).join(", ") });
  for (const v of ticks(lo, hi)) svg.append(el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v ? "var(--grid)" : "var(--ctx)" }), el("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end" }, pl(v, 0)));
  const rect = (x, v, c) => { const y0 = Y(0), y1 = Y(v), r = Math.min(4, w / 2, Math.abs(y1 - y0)), k = v >= 0 ? 1 : -1; return el("path", { d: `M${x} ${y0}V${y1 + k * r}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + k * r}V${y0}Z`, fill: c }); };
  ys.forEach((y, i) => { const cx = L + bw * (i + .5), g = el("g"); g.append(rect(cx - w - 1, a[y], "var(--s1)"), rect(cx + 1, s[y] ?? 0, "var(--ctx)"), el("rect", { x: cx - bw / 2, y: T, width: bw, height: H - T - Bm, fill: "transparent" })); if (bw > 34 || i % 2 === 0) g.append(el("text", { x: cx, y: H - 6, "text-anchor": "middle" }, bw > 34 ? y : "\u2019" + y.slice(2)));
    g.addEventListener("pointerenter", () => { tip.innerHTML = `${y}<br>Portfolio: ${pct(a[y])}<br>S&P 500 ETF: ${pct(s[y] ?? 0)}`; tip.style.left = Math.min(pn.clientWidth - tip.offsetWidth - 6, cx + 24) + "px"; tip.style.top = "60px"; tip.style.opacity = 1; }); g.addEventListener("pointerleave", () => tip.style.opacity = 0); svg.append(g); });
  box.replaceChildren(svg);
}

/* ---------- book page ---------- */
const q = (new URLSearchParams(location.search).get("b") || "COMB1").toUpperCase(), id = ORDER.includes(q) ? q : "COMB1", b = B[id], S = b.stats, TXT = window.BOOK_TEXT[id]; document.title = b.title + " results";
const tile = (n, v) => `<div class="tile"><span>${n}</span><b>${v}</b></div>`, wk = b.w, C1 = "var(--s1)", C2 = "var(--s2)", CX = "var(--ctx)", spyL = [["Portfolio", C1], ["S&P 500 ETF (SPY), dividends reinvested", CX]];
const lv = b.live, src = b.src || {}, RUNS = { 5: "five", 6: "six" };
host.innerHTML = `<div class="head"><div class="tabs" role="navigation" aria-label="Portfolios">${ORDER.map(k => `<a href="book.html?b=${k}"${k === id ? ' aria-current="page"' : ""}>${k}</a>`).join("")}</div><h1>${b.title}</h1><p style="color:var(--ink2);max-width:68ch">${TXT.about} <a href="strategies.html#${id}">See the strategies in ${id}</a></p>${TXT.draft ? `<p class="todo">${TXT.draft}</p>` : ""}</div>
<section id="backtest"><h2>Backtest</h2><p>Simulated ${nice(b.start)} to ${nice(b.end)} from $100,000, run on QuantConnect with its fee model${b.joined ? `, as ${RUNS[b.joined] || b.joined} overlapping runs joined together` : ""}. Hypothetical results, not live trading and not money earned. ${TXT.code}</p>
<div class="tiles">${tile("Annual return", num(S["Compounding Annual Return"]).toFixed(1) + "%")}${tile("Max drawdown", num(S.Drawdown).toFixed(1) + "%")}${tile("Sharpe", num(S["Sharpe Ratio"]).toFixed(2))}${tile("Daily turnover", num(S["Portfolio Turnover"]).toFixed(1) + "%")}${tile("End equity", money(num(S["End Equity"])))}</div>
<p class="note" style="margin-top:12px">Max drawdown is the largest fall from an earlier peak. A higher Sharpe is better. Daily turnover is the value traded per day (counted over calendar days) as a share of the account.</p><p class="note">Sharpe ratio: the average daily return above the interest on three-month US Treasury bills, divided by the standard deviation of the daily returns, scaled to one year. Money not in use is assumed to earn that interest and borrowed money to cost it; money from short sales earns nothing. My own calculation from hypothetical backtests.</p><p class="note">I recalculated the Sharpe ratios on December 28, 2026; they are higher than before mainly because QuantConnect's figure, shown until then, counts weekends and holidays as days without a return, and takes off interest on the whole account, even on money that is not in use.</p>
<div class="bar" role="group" aria-label="Period">${["All", "10Y", "5Y", "3Y", "1Y", "6M", "3M"].map((r, i) => `<button data-r="${r}" aria-pressed="${!i}">${r}</button>`).join("")}<span class="sp"></span><button id="log" aria-pressed="true">Log scale</button><button id="csv">Download CSV</button></div><p class="note" id="per" style="margin-top:12px" aria-live="polite"></p>
${panel("c-eq", "Growth of the starting $100,000", "Weekly closing values", legend(spyL), GROWTH)}${panel("c-dd", "Drawdown", "Worst reading each week, below the previous peak")}
<div class="grid2">${src.ex ? panel("c-ex", "Exposure", "Weekly average, % of equity", legend([["Long", C1], ["Short", C2]]), src.ex) : ""}${src.mg ? panel("c-mg", "Margin used", "Weekly average, % of equity", "", src.mg) : ""}</div>
${src.to ? panel("c-to", "Portfolio turnover", "Traded value per day as % of equity, 13-week average", "", src.to) : ""}${panel("c-yr", "Calendar-year returns", "First and last years may be partial", legend([["Portfolio", C1], ["S&P 500 ETF", CX]]))}
<div class="panel"><header><h3>Monthly returns</h3><p>Backtest, by month</p><p class="swipe">Swipe sideways for more months</p></header>${heat(b.monthly)}</div>
<div class="panel"><header><h3>All statistics</h3><p>${b.joined ? "Calculated from the joined runs with QuantConnect's formulas, except the Sharpe ratio" : "As reported by QuantConnect, except the Sharpe ratio"}</p></header><div class="stats">${Object.entries(S).map(([k, v]) => `<div><span>${k}</span><b>${/^(Start|End) Equity$/.test(k) ? "$" + num(v).toLocaleString("en-US", { maximumFractionDigits: 0 }) : /Fees|Capacity/.test(k) ? "$" + num(v).toLocaleString("en-US", { maximumFractionDigits: 0 }) : /Orders/.test(k) ? num(v).toLocaleString("en-US") : v}</b></div>`).join("")}</div></div></section>
<section id="live"><h2>Live trading</h2>${lv ? `<p>These are real results, unlike the backtest above. Real money at Interactive Brokers, ${nice(b.live_from)} to ${nice(lv.d.at(-1))}, calculated from the broker's statement. Time-weighted, so deposits don't count as returns.</p>
<div class="tiles">${tile("Return since start", pct(lv.ret))}${lv.cmp && lv.cmp.to === lv.d.at(-1) ? tile("Backtest, same days", pct(lv.cmp.bt)) : ""}${tile("S&P 500 ETF", pct(lv.spy.at(-1)))}${tile("Max drawdown", pl(lv.maxdd))}${tile("Volatility, annualized", lv.vol + "%")}${tile("Winning days", lv.up + "%")}${tile("Best day", pct(lv.best))}${tile("Worst day", pct(lv.worst))}</div>
${panel("l-eq", "Live return", "Daily, since the first live session", legend(spyL))}${panel("l-dd", "Live drawdown", "Daily, below the previous peak")}
<div class="panel"><header><h3>Live monthly returns</h3><p>First and last months are partial</p></header>${heat(lv.monthly)}</div>` : `<p>Trading live since ${nice(b.live_from)}. Its daily live curve isn't included yet.</p>`}
<p class="note" style="margin-top:18px">${TXT.live}</p><p class="note">${TXT.december}</p></section>
<section><h2>How to read this</h2><p class="note" style="margin-top:14px">${TXT.caveat}</p>${[TXT.turnover, TXT.start].filter(Boolean).map(x => `<p class="note">${x}</p>`).join("")}<p class="note">A backtest is not a live result. It runs a recent mix of strategies over the whole history, and those strategies were chosen knowing that history. That flatters the result, so expect live performance to be lower.${id === "ROTH" ? " This portfolio never borrows, but its main fund is itself leveraged." : src.ex ? " Leverage is used where the exposure chart goes above 100%. The exposure and margin charts hold one reading a day, so most positions that are opened and closed within the day are missing from them." : " This portfolio uses leverage at times."}</p><p class="note">For information only. Not investment advice or an offer to manage money. Past performance, live or simulated, does not predict future results.</p></section>`;
let range = "All", log = true;
function draw() {
  const mo = { "6M": 6, "3M": 3 }[range], src = mo ? b.t : wk, N = src.d.length; let k = { All: N, "10Y": 522, "5Y": 261, "3Y": 157, "1Y": 53 }[range];
  if (mo) { const e = new Date(src.d[N - 1] + "T12:00"), day = e.getDate(); e.setMonth(e.getMonth() - mo); if (e.getDate() !== day) e.setDate(0); const lo = [e.getFullYear(), e.getMonth() + 1, e.getDate()].map(x => String(x).padStart(2, "0")).join("-"); let i = src.d.findIndex(x => x > lo); k = N - Math.max(0, i - 1); }
  const i0 = Math.max(0, N - k), cut = a => a.slice(i0), some = a => cut(a).some(v => v != null), d = cut(src.d), g = [], eq = cut(src.eq), sp = cut(src.spy), sc = eq[0] / sp[0], sub = (id, t) => { if ($(id)) $(id).closest(".panel").querySelector("header p").textContent = t; };
  $("#per").textContent = `${nice(d[0])} to ${nice(d.at(-1))}: portfolio ${pct(100 * (eq.at(-1) / eq[0] - 1))}, S&P 500 ETF ${pct(100 * (sp.at(-1) / sp[0] - 1))}. The figures above cover the full backtest.`;
  sub("#c-eq", mo ? "Daily closing values" : "Weekly closing values"); sub("#c-dd", mo ? "Daily, below the previous peak" : "Worst reading each week, below the previous peak"); for (const c of ["#c-ex", "#c-mg"]) sub(c, mo ? "Daily, % of equity" : "Weekly average, % of equity"); sub("#c-to", mo ? "Traded value each day as % of equity" : "Traded value per day as % of equity, 13-week average");
  $("#c-eq").closest(".panel").querySelector("h3").textContent = range === "All" ? "Growth of the starting $100,000" : "Equity, with the S&P 500 ETF rebased to match";
  chart($("#c-eq"), { dates: d, h: 340, log, group: g, label: "Backtest equity", fmt: v => money(v), series: [{ name: "S&P 500 ETF", v: sp.map(x => x * sc), color: CX, w: 1.5 }, { name: "Portfolio", v: eq, color: C1, wash: "var(--wash)" }] });
  const P = (x, o) => chart($(x), { dates: d, group: g, fmt: (v, t) => pl(v, t && Number.isInteger(+v.toFixed(6)) ? 0 : 1), zero: true, ...o });
  P("#c-dd", { h: 170, label: "Backtest drawdown", series: [{ name: "Drawdown", v: cut(src.dd), color: C1, wash: "var(--wash)" }] });
  const none = (x, a) => { if (!$(x)) return true; if (some(a)) return false; $(x).innerHTML = '<p class="note">No data for this period.</p>'; return true; };
  if (!none("#c-ex", src.long)) P("#c-ex", { h: 210, label: "Backtest long and short exposure", series: [{ name: "Long", v: cut(src.long), color: C1, wash: "var(--wash)", w: 1.5 }, { name: "Short", v: cut(src.short), color: C2, wash: "var(--wash2)", w: 1.5 }] });
  if (!none("#c-mg", src.margin)) P("#c-mg", { h: 210, label: "Backtest margin used", series: [{ name: "Margin", v: cut(src.margin), color: C1, wash: "var(--wash)", w: 1.5 }] });
  if (!none("#c-to", src.turn)) P("#c-to", { h: 170, label: "Backtest turnover", series: [{ name: "Turnover", v: cut(src.turn), color: C1, wash: "var(--wash)" }] });
  bars($("#c-yr"), annual(b.monthly), annual(b.spyMonthly));
  if (lv) { const h = []; chart($("#l-eq"), { dates: lv.d, h: 300, group: h, zero: true, label: "Live return", fmt: (v, t) => pl(v, t && Number.isInteger(+v.toFixed(6)) ? 0 : 1), series: [{ name: "S&P 500 ETF", v: lv.spy, color: CX, w: 1.5 }, { name: "Portfolio", v: lv.v, color: C1 }] }); chart($("#l-dd"), { dates: lv.d, h: 160, group: h, zero: true, label: "Live drawdown", fmt: (v, t) => pl(v, t && Number.isInteger(+v.toFixed(6)) ? 0 : 1), series: [{ name: "Drawdown", v: lv.dd, color: C1, wash: "var(--wash)" }] }); }
}
document.querySelectorAll("[data-r]").forEach(x => x.onclick = () => { range = x.dataset.r; document.querySelectorAll("[data-r]").forEach(y => y.setAttribute("aria-pressed", y === x)); draw(); });
$("#log").onclick = e => { log = !log; e.currentTarget.setAttribute("aria-pressed", log); draw(); };
$("#csv").onclick = () => { const r = [["week_ending", "backtest_equity_usd", "spy_rebased_usd", "drawdown_pct", "long_exposure_pct", "short_exposure_pct", "margin_pct", "turnover_13w_avg_pct"], ...wk.d.map((d, i) => [d, wk.eq[i], wk.spy[i], wk.dd[i], wk.long[i], wk.short[i], wk.margin[i], wk.turn[i]])], a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([r.map(x => x.join(",")).join("\n")], { type: "text/csv" })); a.download = id + "_backtest_weekly.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 120); }); draw();
})();
