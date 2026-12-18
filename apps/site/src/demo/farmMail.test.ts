import { describe, expect, it } from 'vitest';
import { BUYERS } from '../farm/domain';
import { buyerOf, draftReply, filterMailRows, MAILS, mailRows } from './farmMail';

describe('buyer inbox', () => {
  it('has one mail per buyer, all from real buyers of the farm', () => {
    expect(MAILS.map((m) => m.buyerId).sort()).toEqual(BUYERS.map((b) => b.id).sort());
    for (const m of MAILS) expect(buyerOf(m).email).toContain('@');
  });

  it('shows the same mail in French and in English', () => {
    const fr = mailRows('fr');
    const en = mailRows('en');
    expect(fr[2]?.subject).toBe('45 kg de Liberty pour le chef');
    expect(en[2]?.subject).toBe('45 kg of Liberty for the chef');
    expect(fr[2]?.from).toBe(en[2]?.from);
  });

  it('applies a label chosen by the grower and a read mark', () => {
    const rows = mailRows('en', { m2: 'order' }, new Set(['m1']));
    expect(rows.find((r) => r.id === 'm2')?.label).toBe('order');
    expect(rows.find((r) => r.id === 'm1')?.unread).toBe(false);
    expect(rows.find((r) => r.id === 'm2')?.unread).toBe(true);
  });

  it('searches without caring about accents, and combines it with a label', () => {
    const rows = mailRows('fr');
    expect(filterMailRows(rows, 'cooperative', 'all').map((r) => r.id)).toEqual(['m1']);
    expect(filterMailRows(rows, 'liberty', 'all').map((r) => r.id)).toEqual(['m3']);
    expect(filterMailRows(rows, '', 'order').map((r) => r.id)).toEqual(['m1', 'm3']);
    expect(filterMailRows(rows, 'liberty', 'invoice')).toEqual([]);
  });

  it('writes a draft that is signed by the farm, in the reader language', () => {
    const mail = MAILS[2];
    if (!mail) throw new Error('missing mail');
    expect(draftReply(mail, 'en')).toContain('45 kg');
    expect(draftReply(mail, 'en')).toContain('Kind regards');
    expect(draftReply(mail, 'fr')).toContain('Cordialement');
    expect(draftReply(mail, 'fr')).toContain('Ferme Bleuet');
  });
});
