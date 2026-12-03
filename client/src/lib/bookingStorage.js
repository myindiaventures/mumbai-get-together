const storageKey = (bookingId) => `mgt-checkout-${bookingId}`;
const ticketKey = (bookingId) => `mgt-ticket-${bookingId}`;
const draftKey = (eventId) => `mgt-booking-draft-${eventId}`;

export function saveBookingDraft(eventId, details) {
  try {
    window.localStorage.setItem(draftKey(eventId), JSON.stringify(details));
  } catch {
    // Keep the current form usable if browser storage is unavailable.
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

export function saveCheckoutDetails(bookingId, details) {
  try {
    window.localStorage.setItem(storageKey(bookingId), JSON.stringify(details));
  } catch {
    // Route state still carries the details for the current navigation.
  }
}

export function readCheckoutDetails(bookingId) {
  try {
    const value = window.localStorage.getItem(storageKey(bookingId)) || window.sessionStorage.getItem(storageKey(bookingId));
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function clearBookingDetails(bookingId, eventId) {
  try {
    if (bookingId) {
      window.localStorage.removeItem(storageKey(bookingId));
      window.sessionStorage.removeItem(storageKey(bookingId));
    }
    if (eventId) window.localStorage.removeItem(draftKey(eventId));
  } catch {
    // Payment confirmation should not depend on browser storage being available.
  }
}

export function saveTicket(bookingId, ticket) {
  try {
    window.sessionStorage.setItem(ticketKey(bookingId), JSON.stringify(ticket));
  } catch {
    // The confirmation screen keeps the ticket in component state.
  }
}

export function readSavedTicket(bookingId) {
  try {
    const value = window.sessionStorage.getItem(ticketKey(bookingId));
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
