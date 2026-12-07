# Trade Assassin Manual Trader bridge

This fork contains the complete Deriv DTrader application and is deployed separately from the Trade Assassin React 19/Vite host.

## Trusted session bootstrap

When loaded with `?trade_assassin=1`, the core application waits for a session from its parent. The parent must be exactly:

`https://trade-assassinpro.vercel.app`

The child sends a nonce-bound `REQUEST_SESSION` message. The host validates the logged-in Trade Assassin session and the selected account through its backend, obtains a one-time Deriv WebSocket OTP URL for a demo account, and responds with `AUTH_SESSION`. The child checks parent origin, source window, channel, version, nonce, account ID, WSS protocol, and the Deriv WebSocket host before initializing the existing Deriv client store.

The OAuth access/refresh token is never transferred to the iframe. The OTP URL is short-lived and is used only to open the selected account's Deriv WebSocket session.

The host owns account switching and logout. A user must change accounts in the Trade Assassin account control and reload Manual Trader. The bridge does not accept real accounts.

## Build and deployment

Vercel project: `trade-assassin-manual-trader`

- Node: 24.x
- Install: `npm ci`
- Build: `npm run build:all`
- Output: `packages/core/dist`
- Environment: `TRADE_ASSASSIN_ORIGIN=https://trade-assassinpro.vercel.app`

Do not change the trusted origin without updating the host bridge and the anti-clickjacking allowlist together.
