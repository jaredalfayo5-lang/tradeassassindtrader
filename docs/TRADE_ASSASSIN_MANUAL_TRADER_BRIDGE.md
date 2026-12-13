# Trade Assassin Manual Trader bridge

This fork contains the complete Deriv DTrader application and is deployed separately from the Trade Assassin React 19/Vite host.

## Trusted session bootstrap

When loaded with `?trade_assassin=1`, the core application waits for a session from its parent.

- Production parent: `https://mrtradeassassin.vercel.app`
- Integration-preview parent: `https://mrtradeassassin-git-feature-b669f0-jaredalfayo5-langs-projects.vercel.app`

The child sends a nonce-bound `REQUEST_SESSION` message. The host validates the logged-in Trade Assassin session and selected demo account in the parent page, obtains a one-time Deriv WebSocket OTP URL from the Deriv REST API, and responds with `AUTH_SESSION`. The child validates the exact parent origin and source window, channel, version, nonce, demo account type and account ID, WSS protocol, and Deriv WebSocket host before initializing the existing Deriv client store.

The OAuth access/refresh token is never transferred to the iframe. The OTP URL is short-lived and is used only to open the selected demo account's Deriv WebSocket session. Real-account sessions are rejected by both the host and the iframe.

The host owns account switching and logout. Changing the selected account remounts the frame and requests a fresh account-scoped OTP. Use the main MrTradeAssassin account controls to switch accounts or log out.

## Build and deployment

Vercel project: `trade-assassin-manual-trader`

- Node: 24.x
- Install: `npm ci`
- Build: `npm run build:all`
- Output: `packages/core/dist`
- Production environment: `TRADE_ASSASSIN_ORIGIN=https://mrtradeassassin.vercel.app`
- Preview environment for `feature/classic-dtrader-v1-current`: `TRADE_ASSASSIN_ORIGIN=https://mrtradeassassin-git-feature-b669f0-jaredalfayo5-langs-projects.vercel.app`

Do not change either trusted origin without updating the host bridge and the CSP `frame-ancestors` allowlist together.
