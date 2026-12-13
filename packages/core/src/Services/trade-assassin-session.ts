export type TTradeAssassinExternalSession = {
    account_id: string;
    account_type: 'demo';
    ws_url: string;
    nonce: string;
};

type TSessionMessage = {
    channel?: unknown;
    version?: unknown;
    type?: unknown;
    nonce?: unknown;
    accountId?: unknown;
    accountType?: unknown;
    url?: unknown;
};

const isRecord = (value: unknown): value is TSessionMessage =>
    typeof value === 'object' && value !== null;

const isDemoAccountId = (value: string): boolean => /^(?:VRT|VRTC)[A-Z0-9]+$/i.test(value);

const isDerivWebSocketUrl = (value: string): string | null => {
    try {
        const url = new URL(value);
        if (
            url.protocol !== 'wss:' ||
            !/(^|\\.)derivws\\.com$/i.test(url.hostname) ||
            url.username ||
            url.password
        ) {
            return null;
        }
        return url.toString();
    } catch {
        return null;
    }
};

/**
 * Validate an authenticated session response from the trusted host.
 * Origin and source-window checks must be performed by the message listener
 * before calling this parser.
 */
export const parseTradeAssassinSession = (
    value: unknown,
    expectedNonce: string
): TTradeAssassinExternalSession | null => {
    if (!isRecord(value)) return null;
    if (
        value.channel !== 'TRADE_ASSASSIN_MANUAL_TRADER' ||
        value.version !== 1 ||
        value.type !== 'AUTH_SESSION' ||
        typeof value.nonce !== 'string' ||
        value.nonce !== expectedNonce ||
        typeof value.accountId !== 'string' ||
        !isDemoAccountId(value.accountId) ||
        value.accountType !== 'demo' ||
        typeof value.url !== 'string'
    ) {
        return null;
    }

    const ws_url = isDerivWebSocketUrl(value.url);
    if (!ws_url) return null;

    return {
        account_id: value.accountId,
        account_type: 'demo',
        ws_url,
        nonce: expectedNonce,
    };
};
