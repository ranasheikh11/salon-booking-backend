export const statusPageStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background: radial-gradient(circle at top left, #0f2922 0%, #090d16 55%, #06080e 100%);
    color: #e5e7eb; min-height: 100vh; padding: 32px 18px;
    display: flex; align-items: center; justify-content: center;
  }
  .wrap { width: 100%; max-width: 920px; }
  .hero {
    background: rgba(17, 24, 39, 0.78); border: 1px solid rgba(52, 211, 153, 0.25);
    border-radius: 20px; padding: 28px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(12px);
  }
  .top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; }
  .badge {
    display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px;
    border-radius: 999px; background: rgba(16, 185, 129, 0.14);
    border: 1px solid rgba(16, 185, 129, 0.45); color: #34d399; font-weight: 600; font-size: 13px;
  }
  .dot {
    width: 9px; height: 9px; border-radius: 50%; background: #10b981;
    box-shadow: 0 0 10px #10b981; animation: pulse 1.8s infinite;
  }
  @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(1.25); } }
  h1 { font-size: 26px; font-weight: 700; color: #f9fafb; margin-top: 12px; }
  .sub { color: #9ca3af; font-size: 14px; margin-top: 6px; line-height: 1.5; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 12px; margin-top: 22px; }
  .card {
    background: rgba(31, 41, 55, 0.6); border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 14px; padding: 14px 16px;
  }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #9ca3af; }
  .val { font-size: 16px; font-weight: 600; margin-top: 5px; color: #f3f4f6; }
  .ok { color: #34d399; } .warn { color: #fbbf24; }
  .section { margin-top: 22px; padding-top: 18px; border-top: 1px solid rgba(255, 255, 255, 0.08); }
  .sec-title { font-size: 13px; font-weight: 600; color: #d1d5db; margin-bottom: 10px; }
  .links { display: flex; flex-wrap: wrap; gap: 8px; }
  a.pill, span.chip {
    display: inline-block; padding: 7px 12px; border-radius: 10px; font-size: 12px;
    text-decoration: none; font-family: ui-monospace, Consolas, monospace;
  }
  a.pill {
    background: rgba(59, 130, 246, 0.14); border: 1px solid rgba(59, 130, 246, 0.35); color: #93c5fd;
  }
  a.pill:hover { background: rgba(59, 130, 246, 0.25); color: #fff; }
  span.chip { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: #cbd5e1; }
  .foot { margin-top: 18px; font-size: 12px; color: #6b7280; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
`;
