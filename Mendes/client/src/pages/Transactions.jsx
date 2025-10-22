import { useState } from "react";

export default function Transactions() {
  const [query, setQuery] = useState({ balanceAccountId: "" });
  const [rows, setRows] = useState(null);

  async function load() {
    const url = new URL("/api/transfers", window.location.origin);
    if (query.balanceAccountId) url.searchParams.set("balanceAccountId", query.balanceAccountId);
    const r = await fetch(url).then(r => r.json());
    setRows(r?.data || r?.transactions || r);
  }

  return (
    <div>
      <h2>Transactions (Balance Platform)</h2>
      <div style={{ display:'flex', gap:8, marginBottom:10 }}>
        <input placeholder="Balance Account ID (optional)" value={query.balanceAccountId}
          onChange={e => setQuery(q => ({...q, balanceAccountId: e.target.value}))} />
        <button onClick={load}>Load</button>
      </div>
      <pre style={{ maxWidth: 900, overflow: "auto" }}>{rows ? JSON.stringify(rows, null, 2) : "No data yet"}</pre>
    </div>
  );
}
