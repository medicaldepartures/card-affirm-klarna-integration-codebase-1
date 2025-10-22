import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AdyenCheckout from "@adyen/adyen-web";
import "@adyen/adyen-web/dist/adyen.css";
import Swal from "sweetalert2";


export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);
  const [sp] = useSearchParams(); // handles redirect result params

  useEffect(() => {
    (async () => {
      setLoading(true);
      const sessRes = await fetch("/api/checkout/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: { currency: "USD", value: 120000 } })
      }).then(r => r.json());

      const checkout = await AdyenCheckout({
        clientKey: sessRes.clientKey,
        environment: "test",
        analytics: { enabled: false },
        session: { id: sessRes.id, sessionData: sessRes.sessionData },
        // onPaymentCompleted: (res) => {
        onPaymentCompleted: (res) => {
            Swal.fire({
              title: "✅ Payment Successful!",
              text: "Your payment has been processed successfully.",
              icon: "success",
              confirmButtonColor: "#1d4ed8", // Tailwind blue
              confirmButtonText: "OK",
              backdrop: true,
              timer: 3000,
              timerProgressBar: true,
            });
            console.log("completed", res);
        },
        onError: (err) => console.error(err)
      });

      checkout.create("dropin").mount(containerRef.current);
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <h2>Checkout (BNPL via redirect)</h2>
      <div ref={containerRef} />
      {loading && <p>Loading…</p>}
    </div>
  );
}
