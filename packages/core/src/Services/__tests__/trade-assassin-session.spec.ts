import { parseTradeAssassinSession } from '../trade-assassin-session';

const validMessage = {
    channel: 'TRADE_ASSASSIN_MANUAL_TRADER',
    version: 1,
    type: 'AUTH_SESSION',
    nonce: 'd9428888-122b-4e31-bc2a-32d3f80c3a11',
    accountId: 'VRTC1234567',
    accountType: 'demo',
    url: 'wss://ws.derivws.com/websockets/v3?app_id=123',
};

describe('parseTradeAssassinSession', () => {
    it('accepts a valid demo session from the expected handshake', () => {
        expect(parseTradeAssassinSession(validMessage, validMessage.nonce)).toEqual({
            account_id: 'VRTC1234567',
            account_type: 'demo',
            ws_url: validMessage.url,
            nonce: validMessage.nonce,
        });
    });

    it('accepts the VRT demo account prefix', () => {
        expect(
            parseTradeAssassinSession({ ...validMessage, accountId: 'VRT1234567' }, validMessage.nonce)?.account_id
        ).toBe('VRT1234567');
    });

    it.each([
        ['wrong channel', { channel: 'OTHER' }],
        ['wrong protocol version', { version: 2 }],
        ['wrong message type', { type: 'REQUEST_SESSION' }],
        ['wrong nonce', { nonce: 'different-nonce' }],
        ['real account ID', { accountId: 'CR1234567' }],
        ['unrecognized account ID', { accountId: 'DEMO1234567' }],
        ['real account type', { accountType: 'real' }],
        ['non-WebSocket URL', { url: 'https://ws.derivws.com/websockets/v3' }],
        ['untrusted WebSocket host', { url: 'wss://evil.example/websockets/v3' }],
        ['credential-bearing URL', { url: 'wss://user:pass@ws.derivws.com/websockets/v3' }],
    ])('rejects %s', (_label, override) => {
        expect(parseTradeAssassinSession({ ...validMessage, ...override }, validMessage.nonce)).toBeNull();
    });

    it('rejects non-object messages', () => {
        expect(parseTradeAssassinSession(null, validMessage.nonce)).toBeNull();
        expect(parseTradeAssassinSession('AUTH_SESSION', validMessage.nonce)).toBeNull();
    });
});
