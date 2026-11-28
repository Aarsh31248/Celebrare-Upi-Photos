// This keeps track of active guest browsers listening to a paymentId and pushes 
// real-time status updates (CONFIRMED, EXPIRED, LATE_PAYMENT_REVIEW) the instant 
// a bank email arrives.

// Stores active SSE response streams mapped by paymentIntentId
const clients = new Map();

export const addSseClient = (paymentId, res) => {
  if (!clients.has(paymentId)) {
    clients.set(paymentId, new Set());
  }
  clients.get(paymentId).add(res);

  // Clean up when the guest closes the browser tab or modal
  res.on('close', () => {
    const set = clients.get(paymentId);
    if (set) {
      set.delete(res);
      if (set.size === 0) clients.delete(paymentId);
    }
  });
};

export const notifyPaymentUpdate = (paymentId, payload) => {
  const set = clients.get(paymentId.toString());
  if (!set) return;

  const dataString = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of set) {
    res.write(dataString);
  }
};