/**
 * farmMail.ts: the buyer inbox of Ferme Bleuet as plain data, with the rules to label, search and answer it.
 *
 * Where it lives: apps/site/src/demo, read by GmailDemo.tsx.
 * Problem: the inbox demo needs mails that match the real buyers of the farm (BUYERS), in both languages,
 * and rules that can be tested without React.
 * What it does: lists four buyer mails (co-op order, market stall question, restaurant asking for Liberty
 * berries, jam maker invoice), turns them into MailThread rows for one language so the shared search
 * (filterThreads) works, and writes a first draft of the reply.
 * Gotcha: sample data only. Nothing here reads or sends real mail.
 */
import { BUYERS, type Buyer, type Lang, type Text } from '../farm/domain';
import { filterThreads, type MailThread } from './workModel';

export type MailLabel = 'order' | 'question' | 'invoice';
export const MAIL_LABELS: readonly MailLabel[] = ['order', 'question', 'invoice'];

export interface BuyerMail {
  id: string;
  buyerId: string;
  subject: Text;
  body: Text;
  /** ISO date, July harvest. */
  date: string;
  unread: boolean;
  label: MailLabel;
  /** Opening line of the draft reply. */
  draft: Text;
}

const T = (fr: string, en: string): Text => ({ fr, en });

export const MAILS: BuyerMail[] = [
  {
    id: 'm1',
    buyerId: 'b1',
    subject: T(
      'Commande de la semaine 31 : 900 kg de Bluecrop',
      'Week 31 order: 900 kg of Bluecrop',
    ),
    body: T(
      'Bonjour Marie-Ève, il nous faut 900 kg de Bluecrop pour la semaine 31, livraison mardi avant 8 h. Pouvez-vous confirmer?',
      'Hi Marie-Ève, we need 900 kg of Bluecrop for week 31, delivered Tuesday before 8 am. Can you confirm?',
    ),
    date: '2026-07-22',
    unread: true,
    label: 'order',
    draft: T(
      'Bonjour, c’est confirmé : 900 kg de Bluecrop du Champ du Ruisseau, livrés mardi avant 8 h.',
      'Hello, confirmed: 900 kg of Bluecrop from Champ du Ruisseau, delivered Tuesday before 8 am.',
    ),
  },
  {
    id: 'm2',
    buyerId: 'b2',
    subject: T('Des tartes à croisillons samedi?', 'Lattice pies on Saturday?'),
    body: T(
      'Le stand A est libre samedi. Aurez-vous des tartes à croisillons, et combien? Nos clients les réclament.',
      'Stall A is free on Saturday. Will you have lattice-top pies, and how many? Our customers keep asking.',
    ),
    date: '2026-07-21',
    unread: true,
    label: 'question',
    draft: T(
      'Bonjour, oui : 60 tartes à croisillons samedi, cuites le matin même.',
      'Hello, yes: 60 lattice-top pies on Saturday, baked that morning.',
    ),
  },
  {
    id: 'm3',
    buyerId: 'b3',
    subject: T('45 kg de Liberty pour le chef', '45 kg of Liberty for the chef'),
    body: T(
      'Le chef veut des Liberty, fermes, pour sa tarte du menu. Pouvez-vous nous en réserver 45 kg à partir du 5 août?',
      'The chef wants Liberty berries, firm ones, for the pie on the menu. Can you set aside 45 kg from August 5?',
    ),
    date: '2026-07-20',
    unread: false,
    label: 'order',
    draft: T(
      'Bonjour, le Rang des Outardes (Liberty) mûrit début août. Nous vous réservons 45 kg dès le 5.',
      'Hello, Rang des Outardes (Liberty) ripens in early August. We will set aside 45 kg from the 5th.',
    ),
  },
  {
    id: 'm4',
    buyerId: 'b4',
    subject: T('Facture 2026-0731 : 300 kg', 'Invoice 2026-0731: 300 kg'),
    body: T(
      'Voici la facture pour 300 kg à 4,80 $ le kilo, soit 1 440 $. Paiement sous 30 jours.',
      'Here is the invoice for 300 kg at $4.80 per kilo, so $1,440. Payment within 30 days.',
    ),
    date: '2026-07-18',
    unread: false,
    label: 'invoice',
    draft: T(
      'Bonjour, facture bien reçue. Le paiement partira cette semaine.',
      'Hello, invoice received. Payment goes out this week.',
    ),
  },
];

export const buyerOf = (mail: BuyerMail): Buyer => {
  const found = BUYERS.find((b) => b.id === mail.buyerId);
  if (!found) throw new Error(`Unknown buyer ${mail.buyerId}`);
  return found;
};

/** A mail row for one language, with the label the grower chose (or the default one). */
export interface MailRow extends MailThread {
  label: MailLabel;
  email: string;
  buyerId: string;
}

export function mailRows(
  lang: Lang,
  labels: Readonly<Record<string, MailLabel>> = {},
  read: ReadonlySet<string> = new Set(),
): MailRow[] {
  return MAILS.map((m) => {
    const buyer = buyerOf(m);
    return {
      id: m.id,
      from: buyer.name,
      subject: m.subject[lang],
      body: m.body[lang],
      date: m.date,
      unread: m.unread && !read.has(m.id),
      label: labels[m.id] ?? m.label,
      email: buyer.email,
      buyerId: buyer.id,
    };
  });
}

/** Search text and an optional label, both at once. An empty query keeps every mail of the label. */
export function filterMailRows(
  rows: readonly MailRow[],
  query: string,
  label: MailLabel | 'all',
): MailRow[] {
  return filterThreads(rows, query).filter((r) => label === 'all' || r.label === label);
}

/** First draft of the answer: the greeting made for this mail, then the farm's signature. */
export function draftReply(mail: BuyerMail, lang: Lang, sender = 'Marie-Ève'): string {
  const sign = lang === 'fr' ? 'Cordialement' : 'Kind regards';
  return `${mail.draft[lang]}\n\n${sign},\n${sender}, Ferme Bleuet`;
}
