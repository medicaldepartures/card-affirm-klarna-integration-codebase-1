import Adyen from "@adyen/api-library";
const { Client, CheckoutAPI, BalancePlatform, Transfers } = Adyen;

export function makeClient() {
  const env = (process.env.ADYEN_ENV || "TEST").toUpperCase();
  const client = new Client({
    apiKey: process.env.ADYEN_API_KEY,
    environment: env === "LIVE" ? "LIVE" : "TEST",
  });
  return {
    checkout: new CheckoutAPI(client),
    transfers: new Transfers(client),
    balance: new BalancePlatform(client),
    client,
  };
}
