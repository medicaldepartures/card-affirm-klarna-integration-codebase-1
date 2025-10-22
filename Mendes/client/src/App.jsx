import React from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

export default function App() {
  const { pathname } = useLocation();
  return (
    <div style={{ fontFamily: 'Inter, system-ui, Arial', padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>CuraPay × Adyen (Basic)</h1>
      <nav style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Link to='/checkout' style={{ fontWeight: pathname==='/checkout'?'700':'400' }}>Checkout</Link>
        <Link to='/cards' style={{ fontWeight: pathname==='/cards'?'700':'400' }}>Cards</Link>
        <Link to='/transactions' style={{ fontWeight: pathname==='/transactions'?'700':'400' }}>Transactions</Link>
      </nav>
      <Outlet />
      <footer style={{ marginTop: 32, fontSize: 12, opacity: .7 }}>
        Demo only—use secure storage, HMAC, and proper error handling in prod.
      </footer>
    </div>
  )
}
