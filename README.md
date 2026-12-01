# Celo Invoice FX

Exact-output planning for a local stablecoin invoice. The Textile FX v2 preview supplies the indicative funding-token debit. Integer atomic amounts stay strings at the HTTP boundary and BigInts for comparisons. The invoice recipient stays local.

Run `node preview.mjs invoice.json` with `id`, `recipient`, `localToken`, `fundingToken`, `localAmount` and `maxFundingAmount`. Use Celo token addresses from Textile's enabled corridor and atomic units. A preview is indicative and the client only asks Textile for a price.

Next milestone: obtain a firm quote for the actual payer, confirm onchain transaction details with the owner, add attribution, register the agent in ERC-8004 and prove the user workflow on Celo mainnet.

Verification: four fixture scenarios and a live indicative USDT-to-cNGN Celo preview passed. The preview does not reserve liquidity.
