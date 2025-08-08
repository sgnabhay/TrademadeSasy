
# TrademadeSasy RAW (Static SPA)

This is a minimal **static** web app for quick testing:
- Tabs: Dashboard, Charts, Signals, News, Reports
- TradingView embed (iframe) with symbol/timeframe switch
- Auto-refresh toggle (30s) + manual refresh
- Fake balance, simulated signals, TP/SL, ChatGPT-style vote placeholder
- Buy/Sell pressure meter
- Export signals (CSV/JSON) and download simple report

## Run Locally (no build needed)
Just open `index.html` in a browser (Chrome recommended).
For best results with file access, serve via a tiny static server:

```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080
```

## Deploy to Firebase Hosting
1. Install CLI
```bash
npm i -g firebase-tools
firebase login
```
2. Init hosting inside the project folder
```bash
firebase init hosting
# ? Use an existing project or create a new one
# ? public directory:  (type)  .
# ? Configure as a single-page app:  Yes
```
3. Deploy
```bash
firebase deploy
```

That's it. You will get a live URL in the terminal.

> NOTE: This RAW build uses mock/simulated signals. For live signals, connect your backend and replace `randomSignal()` in `assets/app.js` with real API calls.
