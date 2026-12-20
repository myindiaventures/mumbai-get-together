const draftKey = (eventId) => `mgt-booking-draft-${eventId}`;
const checkoutKey = 'mgt-pending-hosted-checkout';
const eventCheckoutKey = (eventId) => `${checkoutKey}-${eventId}`;
const thankYouNameKey = 'mgt-thank-you-name';

export function saveBookingDraft(eventId, details) {
  try {
    window.localStorage.setItem(draftKey(eventId), JSON.stringify(details));
  } catch {
    // Keep the form usable if browser storage is unavailable.
  }
}

export function readBookingDraft(eventId) {
  try {
    const value = window.localStorage.getItem(draftKey(eventId));
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function savePendingHostedCheckout(checkout) {
  try {
    window.localStorage.setItem(checkoutKey, JSON.stringify(checkout));
    if (checkout.eventId) window.localStorage.setItem(eventCheckoutKey(checkout.eventId), JSON.stringify(checkout));
    window.sessionStorage.removeItem(thankYouNameKey);
  } catch {
    // The current navigation can still continue without browser storage.
  }
}

export function readPendingHostedCheckout(eventId) {
  try {
    if (eventId) {
      const saved = window.localStorage.getItem(eventCheckoutKey(eventId));
      if (saved) return JSON.parse(saved);
    }
    const value = window.localStorage.getItem(checkoutKey);
    const pending = value ? JSON.parse(value) : null;
    return eventId && pending?.eventId !== eventId ? null : pending;
  } catch {
    return null;
  }
}

export function rememberThankYouName(name) {
  try {
    if (name) window.sessionStorage.setItem(thankYouNameKey, name);
  } catch {
    // The thank-you page can still show a generic greeting.
  }
}

export function readThankYouName() {
  try {
    return window.sessionStorage.getItem(thankYouNameKey) || '';
  } catch {
    return '';
  }
}

export function clearBookingDetails(bookingId, eventId) {
  try {
    if (eventId) window.localStorage.removeItem(draftKey(eventId));
    if (bookingId) {
      window.localStorage.removeItem(`mgt-checkout-${bookingId}`);
    }
    const pending = readPendingHostedCheckout();
    if (pending?.bookingId === bookingId) window.localStorage.removeItem(checkoutKey);
    if (eventId && readPendingHostedCheckout(eventId)?.bookingId === bookingId) window.localStorage.removeItem(eventCheckoutKey(eventId));
  } catch {
    // The flow should not depend on browser storage being available.
  }
}
