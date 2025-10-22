import { useState } from "react";

export default function Cards() {
  const [result, setResult] = useState(null);
  const [balanceAccountId, setBA] = useState("");

  async function createCard() {
    const r = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ balanceAccountId })
    }).then(r => r.json());
    setResult(r);
  }

  async function setRule() {
    if (!result?.id) return;
    await fetch(`/api/cards/${result.id}/rule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyLimitMinorUnits: 200000 }) // $2,000.00
    });
    alert("Daily limit rule applied");
  }

  return (
    <div>
      <h2>Virtual Cards</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <input placeholder="Balance Account ID" value={balanceAccountId} onChange={e => setBA(e.target.value)} />
        <button onClick={createCard}>Create virtual card</button>
      </div>
      {result && <pre style={{ maxWidth: 900, overflow: "auto" }}>{JSON.stringify(result, null, 2)}</pre>}
      {result && <button onClick={setRule}>Apply daily limit</button>}
      <p style={{maxWidth:700}}>
        To <b>change/reveal PIN</b> safely, implement Adyen’s PIN key exchange flow in your client, then call
        <code> /api/cards/:id/pin</code>.
      </p>
    </div>
  );
}
