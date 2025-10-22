import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { makeClient } from "./adyen.js";

dotenv.config();
const app = express();
app.use(bodyParser.json());

const { checkout, transfers, balance } = makeClient();

// In-memory demo stores
const paymentsByPsp = new Map(); // pspReference -> summary
const sessionsByRef = new Map();

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// 1) Create Checkout Session (supports BNPL redirect methods via Drop-in)
app.post("/api/checkout/sessions", async (req, res) => {
  try {
    const { amount = { currency: "USD", value: 50000 }, reference } = req.body || {};
    // const result = await checkout.sessions({
    //   amount,
    //   reference: reference || `CP-${Date.now()}`,
    //   merchantAccount: process.env.ADYEN_MERCHANT_ACCOUNT,
    //   returnUrl: "http://localhost:5173/checkout",
    //   channel: "Web",
    // });
    // res.json({
    //   clientKey: process.env.ADYEN_CLIENT_KEY,
    //   ...result,
    // });

    // --------------------------------------------------------------------------------

    // const result = await checkout.sessions({
    //   amount: { currency: "USD", value: 120000 },      // try EUR for Klarna; AUD for Afterpay, etc.
    //   countryCode: "US",                                // shopper’s country (affects available methods)
    //   merchantAccount: process.env.ADYEN_MERCHANT_ACCOUNT,
    //   reference: reference || `CP-${Date.now()}`,
    //   returnUrl: "http://localhost:5173/checkout",
    //   channel: "Web",
    //   shopperLocale: "en_US",                           // optional, improves UX
    //   // lineItems: [                                      // many BNPLs require this
    //   //   { quantity: 1, amountExcludingTax: 120000, taxPercentage: 0, description: "Consultation", id: "ITEM1" }
    //   // ],
    //   // If you ONLY want to test BNPL, you can hint:
    //   allowedPaymentMethods: ["scheme", "klarna_paynow", "klarna_paylater", "klarna_account"]
    // });
    // res.json({
    //   clientKey: process.env.ADYEN_CLIENT_KEY,
    //   ...result,
    // });
    // ----------------------------------------------------------------------------
    // const sessionsResponse = await checkout.sessions({
    //   channel: "Web",
    //   amount: { currency: "EUR", value: 120000 },      // try EUR to see Klarna
    //   countryCode: "DE",                                // Klarna-friendly country
    //   shopperLocale: "de-DE",
    //   merchantAccount: process.env.ADYEN_MERCHANT_ACCOUNT,
    //   reference: `CURA-${Date.now()}`,
    //   returnUrl: "http://localhost:5173/checkout",

    //   // ✅ correct field for /sessions:
    //   allowedPaymentMethods: ["scheme", "klarna_paynow", "klarna_paylater", "klarna_account"],
    // });
    // res.json({
    //   clientKey: process.env.ADYEN_CLIENT_KEY,
    //   ...sessionsResponse,
    // });
    
    
    // ------------------------------------------------------------------------
    // Adyen Node API Library v16.1.0
    // Require the parts of the module you want to use
    // const { Client, CheckoutAPI } = require('@adyen/api-library');

    // Create the request object
    // const createCheckoutSessionRequest = {
    //   merchantAccount: process.env.ADYEN_MERCHANT_ACCOUNT,
    //   reference: "123456789",
    //   amount: {
    //     currency: "SEK",
    //     value: 1000
    //   },
    //   shopperLocale: "en_US",
    //   countryCode: "SE",
    //   telephoneNumber: "+46 840 839 298",
    //   shopperEmail: "youremail@email.com",
    //   shopperName: {
    //     firstName: "Testperson-se",
    //     gender: "UNKNOWN",
    //     lastName: "Approved"
    //   },
    //   shopperReference: "YOUR_UNIQUE_SHOPPER_ID",
    //   billingAddress: {
    //     city: "Ankeborg",
    //     country: "SE",
    //     houseNumberOrName: "1",
    //     postalCode: "12345",
    //     street: "Stargatan"
    //   },
    //   deliveryAddress: {
    //     city: "Ankeborg",
    //     country: "SE",
    //     houseNumberOrName: "1",
    //     postalCode: "12345",
    //     street: "Stargatan"
    //   },
    //   dateOfBirth: new Date("1996-09-04"),
    //   socialSecurityNumber: "0108",
    //   returnUrl: "my-app://adyen",
    //   lineItems: [ {
    //     quantity: "1",
    //     taxPercentage: "2100",
    //     description: "Shoes",
    //     id: "Item #1",
    //     amountIncludingTax: "400",
    //     productUrl: "URL_TO_PURCHASED_ITEM",
    //     imageUrl: "URL_TO_PICTURE_OF_PURCHASED_ITEM"
    //   }, {
    //     quantity: "2",
    //     taxPercentage: "2100",
    //     description: "Socks",
    //     id: "Item #2",
    //     amountIncludingTax: "300",
    //     productUrl: "URL_TO_PURCHASED_ITEM",
    //     imageUrl: "URL_TO_PICTURE_OF_PURCHASED_ITEM"
    //   } ]
    // }

    // // Make the request
    // const checkoutAPI = new CheckoutAPI(client);
    // const response = checkoutAPI.PaymentsApi.sessions(createCheckoutSessionRequest, { idempotencyKey: "UUID" });
    // return response;

    // -------------------------------------------------------------------------
    // inside your POST /api/checkout/sessions handler:
    const sessionRequest = {
      amount: { currency: "EUR", value: 120000 },   // €1,200.00
      reference: `CURA-${Date.now()}`,
      returnUrl: "http://localhost:5173/checkout",
      merchantAccount: process.env.ADYEN_MERCHANT_ACCOUNT, // MedicalDepartures_ECOM_US_TEST
      countryCode: "DE",
      shopperLocale: "de-DE",
      channel: "Web",
      // strongly recommended by Klarna:
      shopperEmail: "test@example.com",
      shopperIP: "127.0.0.1",
      shopperName: { firstName: "Max", lastName: "Mustermann", gender: "UNKNOWN" },
      billingAddress: {
        street: "Alexanderplatz",
        houseNumberOrName: "1",
        postalCode: "10178",
        city: "Berlin",
        country: "DE"
      },
      // Klarna requires itemization; total must match amount.value
      lineItems: [
        {
          id: "sku-1",
          description: "Medical service deposit",
          quantity: 1,
          amountIncludingTax: 120000,  // equals total
          taxPercentage: 0
        }
      ],
      // optional: let Adyen filter for you, or include exact types:
      // allowedPaymentMethods: ["scheme","klarna_paynow","klarna_paylater","klarna_account"]
    };
    const resSessions = await checkout.sessions(sessionRequest);
    console.log("------____resSessions____---------");
    console.log(resSessions);
  } catch (e) {
    console.error("createSession error:", e?.response?.body || e);
    res.status(500).json({ error: "Failed to create session", detail: e?.response?.body });
  }
});


// 2) Webhooks endpoint to capture final outcomes
app.post("/api/webhooks/adyen", async (req, res) => {
  try {
    const notif = req.body;
    console.log("-----------====notif=====-------");
    console.log(notif);
    console.log(notif.notificationItems[0]);
    if (notif?.notificationItems) {
      for (const item of notif.notificationItems) {
        const ev = item.NotificationRequestItem;
        const pspRef = ev.pspReference;
        paymentsByPsp.set(pspRef, {
          success: ev.success === "true",
          eventCode: ev.eventCode,
          amount: ev.amount,
          merchantReference: ev.merchantReference,
          additionalData: ev.additionalData
        });
      }
    }
    // Respond per Adyen requirement
    res.send("[accepted]");
  } catch (e) {
    console.error("webhook error:", e);
    res.status(500).send("error");
  }
});

// 3) Query cached payment by pspReference (demo)
app.get("/api/payments/:pspRef", (req, res) => {
  const data = paymentsByPsp.get(req.params.pspRef);
  if (!data) return res.status(404).json({ error: "Not found (check webhooks)" });
  res.json(data);
});

// 4) List platform transactions
app.get("/api/transfers", async (req, res) => {
  try {
    const { balanceAccountId, accountHolderId, pageSize = 20 } = req.query;
    const params = { pageSize: Number(pageSize) };
    if (balanceAccountId) params.balanceAccountId = balanceAccountId;
    if (accountHolderId) params.accountHolderId = accountHolderId;
    const out = await transfers.getTransactions(params);
    res.json(out);
  } catch (e) {
    console.error("transfers error:", e.response?.body || e);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

// 5) Balance account details
app.get("/api/balance-accounts/:id", async (req, res) => {
  try {
    const out = await balance.getBalanceAccount({ id: req.params.id });
    res.json(out);
  } catch (e) {
    console.error("balance account error:", e.response?.body || e);
    res.status(500).json({ error: "Failed to fetch balance account" });
  }
});

// 6) Create a virtual card (payment instrument)
app.post("/api/cards", async (req, res) => {
  try {
    const { balanceAccountId, description = "CuraPay Virtual Card" } = req.body || {};
    if (!balanceAccountId) return res.status(400).json({ error: "balanceAccountId is required" });
    const out = await balance.createPaymentInstrument({
      type: "card",
      card: { formFactor: "virtual" },
      description,
      balanceAccountId
    });
    res.json(out);
  } catch (e) {
    console.error("create card error:", e.response?.body || e);
    res.status(500).json({ error: "Failed to create virtual card" });
  }
});

// 7) Change or reveal PIN (requires client-side key exchange/encryption)
app.post("/api/cards/:id/pin", async (req, res) => {
  try {
    const { action, encryptedPinBlock, encryptedKey, publicKeyFingerprint } = req.body || {};
    if (action === "change") {
      const out = await balance.changePin({
        paymentInstrumentId: req.params.id,
        encryptedPinBlock,
        encryptedKey,
        publicKeyFingerprint
      });
      res.json(out);
    } else if (action === "reveal") {
      const out = await balance.revealPin({
        paymentInstrumentId: req.params.id,
        encryptedKey,
        publicKeyFingerprint
      });
      res.json(out);
    } else {
      res.status(400).json({ error: "action must be 'change' or 'reveal'" });
    }
  } catch (e) {
    console.error("pin error:", e.response?.body || e);
    res.status(500).json({ error: "PIN operation failed" });
  }
});

// 8) Apply a daily spend limit rule to this card
app.post("/api/cards/:id/rule", async (req, res) => {
  try {
    const { dailyLimitMinorUnits = 500000, currency = "USD" } = req.body || {};
    const out = await balance.createTransactionRule({
      type: "intervalLimits",
      ruleRestrictions: [{
        interval: "daily",
        operationType: "authorisation",
        amount: { value: dailyLimitMinorUnits, currency }
      }],
      entityKey: { id: req.params.id, type: "paymentInstrument" }
    });
    res.json(out);
  } catch (e) {
    console.error("rule error:", e.response?.body || e);
    res.status(500).json({ error: "Failed to create transaction rule" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("Server running on " + port));
