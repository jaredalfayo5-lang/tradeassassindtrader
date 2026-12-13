/* eslint-disable import/no-named-as-default-member */
/* eslint-disable import/no-named-as-default */
import React from 'react';
import { createRoot } from 'react-dom/client';

import App from 'App/app.jsx';
import initStore from 'App/initStore';
// eslint-disable-next-line
import registerServiceWorker from 'Utils/PWA';

import AppNotificationMessages from './App/Containers/app-notification-messages.jsx';
import { parseTradeAssassinSession } from './Services/trade-assassin-session';
import type { TTradeAssassinExternalSession } from './Services/trade-assassin-session';

if (
    !!window?.localStorage.getItem?.('debug_service_worker') || // To enable local service worker related development
    !window.location.hostname.startsWith('localhost')
) {
    registerServiceWorker();
}

const TRADE_ASSASSIN_CHANNEL = 'TRADE_ASSASSIN_MANUAL_TRADER';
const TRADE_ASSASSIN_VERSION = 1;
const TRADE_ASSASSIN_ORIGIN = process.env.TRADE_ASSASSIN_ORIGIN || '';

const requestTradeAssassinSession = (): Promise<TTradeAssassinExternalSession | null> => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('trade_assassin') !== '1') return Promise.resolve(null);

    return new Promise((resolve, reject) => {
        const parent_origin = TRADE_ASSASSIN_ORIGIN;
        if (!parent_origin || window.parent === window) {
            reject(new Error('Trade Assassin parent origin is not configured.'));
            return;
        }

        const nonce = crypto.randomUUID();
        let timeout_id: number | undefined, retry_id: number | undefined, onMessage: (event: MessageEvent) => void;
        const cleanup = () => {
            if (timeout_id !== undefined) window.clearTimeout(timeout_id);
            if (retry_id !== undefined) window.clearInterval(retry_id);
            if (onMessage) window.removeEventListener('message', onMessage);
        };

        onMessage = (event: MessageEvent) => {
            if (event.origin !== parent_origin || event.source !== window.parent) return;
            const message = event.data;
            if (message?.channel !== TRADE_ASSASSIN_CHANNEL || message.version !== TRADE_ASSASSIN_VERSION) return;
            if (message.nonce !== nonce) return;

            if (message.type === 'SESSION_ERROR') {
                cleanup();
                reject(new Error(String(message.message || 'Trade Assassin session could not be created.')));
                return;
            }

            const external_session = parseTradeAssassinSession(message, nonce);
            if (!external_session) return;

            cleanup();
            resolve(external_session);
        };

        const sendSessionRequest = () => {
            window.parent.postMessage({
                channel: TRADE_ASSASSIN_CHANNEL,
                version: TRADE_ASSASSIN_VERSION,
                type: 'REQUEST_SESSION',
                nonce,
            }, parent_origin);
        };

        window.addEventListener('message', onMessage);
        timeout_id = window.setTimeout(() => {
            cleanup();
            reject(new Error('Trade Assassin session handshake timed out. Return to the main site and reconnect your demo account.'));
        }, 30000);

        // The iframe may start before the host's React message listener has
        // mounted. Retry the same nonce until the host answers, preventing a
        // one-shot postMessage race from leaving DTrader unauthenticated.
        retry_id = window.setInterval(sendSessionRequest, 800);
        sendSessionRequest();
    });
};

const initApp = async () => {
    let external_session: TTradeAssassinExternalSession | null = null;
    try {
        external_session = await requestTradeAssassinSession();
        const root_store = await initStore(AppNotificationMessages, external_session);

        const wrapper = document.getElementById('derivatives_trader');
        if (wrapper) {
            const root = createRoot(wrapper);
            root.render(<App root_store={root_store} />);
        }

        if (external_session && window.parent !== window) {
            window.parent.postMessage({
                channel: TRADE_ASSASSIN_CHANNEL,
                version: TRADE_ASSASSIN_VERSION,
                type: 'SESSION_READY',
                accountId: external_session.account_id,
                nonce: external_session.nonce,
            }, TRADE_ASSASSIN_ORIGIN);
        }
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error('[Trade Assassin bridge] Initialization failed:', error);
        const detail = external_session
            ? 'DTrader could not authorize the selected demo account. Check the Deriv connection and retry.'
            : error instanceof Error
              ? error.message
              : 'Unknown session initialization error.';
        if (external_session && window.parent !== window) {
            window.parent.postMessage({
                channel: TRADE_ASSASSIN_CHANNEL,
                version: TRADE_ASSASSIN_VERSION,
                type: 'SESSION_ERROR',
                nonce: external_session.nonce,
                message: detail,
            }, TRADE_ASSASSIN_ORIGIN);
        }
        const wrapper = document.getElementById('derivatives_trader');
        if (wrapper) {
            const error_message = document.createElement('p');
            error_message.style.padding = '24px';
            error_message.textContent =
                'Trade Assassin could not establish the selected Deriv session. ' +
                detail + ' Return to Trade Assassin and reconnect your demo account.';
            wrapper.replaceChildren(error_message);
        }
    }
};

initApp();
