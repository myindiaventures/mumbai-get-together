const draftKey = (eventId) => `mgt-booking-draft-${eventId}`;
const checkoutKey = 'mgt-pending-hosted-checkout';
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
    window.sessionStorage.removeItem(thankYouNameKey);
  } catch {
    // The current navigation can still continue without browser storage.
  }
}

export function readPendingHostedCheckout() {
  try {
    const value = window.localStorage.getItem(checkoutKey);
    return value ? JSON.parse(value) : null;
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
  } catch {
    // The flow should not depend on browser storage being available.
  }
}
