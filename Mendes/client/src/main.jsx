import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import App from './App.jsx'
import Checkout from './pages/Checkout.jsx'
import Cards from './pages/Cards.jsx'
import Transactions from './pages/Transactions.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<App />}>
          <Route path='checkout' element={<Checkout />} />
          <Route path='cards' element={<Cards />} />
          <Route path='transactions' element={<Transactions />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
