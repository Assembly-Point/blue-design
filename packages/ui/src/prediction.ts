/**
 * prediction.ts: client-side prediction with server reconciliation, as a small framework-free store.
 *
 * Where it lives: packages/ui. Apps use it for any action the user expects to feel instant
 * (move a card, rename a file, toggle a setting) while the server confirms it later.
 *
 * How it works: `confirmed` is the server's truth. Each submitted op is applied on top of it
 * immediately (`predicted`), and kept in `pending` until the server acks it. Ops go to the server
 * one at a time, in order. When the server refuses an op, that op and every later pending op
 * (they were predicted on top of it) are rolled back, and `rollbackMessage` gives the text to show.
 * When the connection drops (setOnline(false)), ops stay pending; setOnline(true) replays them.
 *
 * Worth knowing: apply must be pure (state, op) => state. Call setOnline from the app's own
 * online/offline events; this module does not read the browser itself.
 */

export interface PredictionOptions<S, O> {
  initial: S;
  apply: (state: S, op: O) => S;
  /** Resolves when the server accepts the op, rejects when it refuses it or the network fails. */
  send: (op: O) => Promise<void>;
  /** Text shown after a refusal. The caller translates it. */
  rollbackMessage: (error: unknown, op: O) => string;
}

export interface PendingOp<O> {
  id: number;
  op: O;
  /** True once a send was attempted and not yet acked or dropped. */
  sent: boolean;
}

export interface Prediction<S, O> {
  /** Server state plus every pending op: what the user sees. */
  getState: () => S;
  /** Last state the server accepted. */
  getConfirmed: () => S;
  getPending: () => readonly PendingOp<O>[];
  /** Message for the last rollback, or null. Cleared by dismissRollback. */
  getRollback: () => string | null;
  dismissRollback: () => void;
  isOnline: () => boolean;
  /** Predict the op now and send it. Returns its id. */
  submit: (op: O) => number;
  /** Go offline (ops wait) or back online (pending ops replay in order). */
  setOnline: (online: boolean) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createPrediction<S, O>(opts: PredictionOptions<S, O>): Prediction<S, O> {
  let confirmed = opts.initial;
  let predicted = opts.initial;
  let pending: PendingOp<O>[] = [];
  let online = true;
  let busy = false;
  let seq = 0;
  let rollback: string | null = null;
  const listeners = new Set<() => void>();

  const recompute = () => {
    predicted = pending.reduce((state, entry) => opts.apply(state, entry.op), confirmed);
  };
  const emit = () => {
    recompute();
    for (const listener of listeners) listener();
  };

  async function pump(): Promise<void> {
    if (busy || !online) return;
    busy = true;
    try {
      let next = pending.find((entry) => !entry.sent);
      while (next && online) {
        next.sent = true;
        try {
          await opts.send(next.op);
          confirmed = opts.apply(confirmed, next.op);
          pending = pending.filter((entry) => entry !== next);
        } catch (error) {
          if (!online) {
            // The connection dropped mid-send: keep the op for replay.
            next.sent = false;
            break;
          }
          // Refused: roll back this op and the later ops that were predicted on top of it.
          const at = pending.indexOf(next);
          rollback = opts.rollbackMessage(error, next.op);
          pending = pending.slice(0, at);
        }
        emit();
        next = pending.find((entry) => !entry.sent);
      }
    } finally {
      busy = false;
    }
  }

  return {
    getState: () => predicted,
    getConfirmed: () => confirmed,
    getPending: () => pending,
    getRollback: () => rollback,
    dismissRollback: () => {
      rollback = null;
      emit();
    },
    isOnline: () => online,
    submit: (op) => {
      const id = ++seq;
      pending = [...pending, { id, op, sent: false }];
      emit();
      void pump();
      return id;
    },
    setOnline: (value) => {
      online = value;
      if (online) void pump();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
