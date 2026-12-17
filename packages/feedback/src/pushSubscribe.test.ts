import { describe, expect, it, vi } from 'vitest';
import {
  type PushManagerLike,
  type PushSub,
  type RegistrationLike,
  subscribePush,
  unsubscribePush,
  urlBase64ToUint8Array,
} from './pushSubscribe';

const JSON_SUB = {
  endpoint: 'https://push.example.test/abc',
  keys: { p256dh: 'p256', auth: 'auth' },
};

function fakeSub(): PushSub {
  return {
    ...JSON_SUB,
    toJSON: () => JSON_SUB,
    unsubscribe: vi.fn(async () => true),
  };
}

/** Fake PushManager: holds at most one subscription, like the browser does per registration. */
function fakeRegistration(existing: PushSub | null = null) {
  let current = existing;
  const manager: PushManagerLike = {
    getSubscription: vi.fn(async () => current),
    subscribe: vi.fn(async () => {
      current = fakeSub();
      return current;
    }),
  };
  const reg: RegistrationLike = { pushManager: manager };
  return { reg, manager };
}

describe('subscribePush', () => {
  it('subscribes with the decoded key and stores the JSON on the server', async () => {
    const { reg, manager } = fakeRegistration();
    const post = vi.fn(async () => {});
    const result = await subscribePush(reg, 'AQID', post);
    expect(manager.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: new Uint8Array([1, 2, 3]),
    });
    expect(post).toHaveBeenCalledWith('/subscribe', JSON_SUB);
    expect(result).toEqual(JSON_SUB);
  });

  it('reuses an existing subscription instead of creating a second one', async () => {
    const { reg, manager } = fakeRegistration(fakeSub());
    await subscribePush(
      reg,
      'AQID',
      vi.fn(async () => {}),
    );
    expect(manager.subscribe).not.toHaveBeenCalled();
  });

  it('does not report success when the server rejects the subscription', async () => {
    const { reg } = fakeRegistration();
    const post = vi.fn(async () => {
      throw new Error('push /subscribe failed: 500');
    });
    await expect(subscribePush(reg, 'AQID', post)).rejects.toThrow('500');
  });
});

describe('unsubscribePush', () => {
  it('tells the server the endpoint, then unsubscribes in the browser', async () => {
    const sub = fakeSub();
    const { reg } = fakeRegistration(sub);
    const post = vi.fn(async () => {});
    expect(await unsubscribePush(reg, post)).toBe(true);
    expect(post).toHaveBeenCalledWith('/unsubscribe', { endpoint: JSON_SUB.endpoint });
    expect(sub.unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('keeps the browser subscription when the server call fails', async () => {
    const sub = fakeSub();
    const { reg } = fakeRegistration(sub);
    const post = vi.fn(async () => {
      throw new Error('push /unsubscribe failed: 500');
    });
    await expect(unsubscribePush(reg, post)).rejects.toThrow('500');
    expect(sub.unsubscribe).not.toHaveBeenCalled();
  });

  it('returns false and posts nothing when there is no subscription', async () => {
    const { reg } = fakeRegistration();
    const post = vi.fn(async () => {});
    expect(await unsubscribePush(reg, post)).toBe(false);
    expect(post).not.toHaveBeenCalled();
  });
});

describe('urlBase64ToUint8Array', () => {
  it('decodes URL-safe base64 without padding', () => {
    // 0xfb 0xff 0xbf encodes to "-_-_" in URL-safe base64 with no padding
    expect(Array.from(urlBase64ToUint8Array('-_-_'))).toEqual([0xfb, 0xff, 0xbf]);
  });

  it('decodes a value that needs padding', () => {
    expect(Array.from(urlBase64ToUint8Array('AQ'))).toEqual([1]);
  });
});
