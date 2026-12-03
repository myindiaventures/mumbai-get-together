import LegalPage from './LegalPage';

const sections = [
  { heading: 'Before you book', paragraphs: ['Please check the event date, time, venue, inclusions and any event-specific cancellation terms before paying. Tickets are linked to the event and booking shown in your confirmation. A booking cannot be transferred unless the event listing or organiser allows it.'] },
  { heading: 'Attendee cancellation requests', paragraphs: ['Whether an attendee may cancel and receive a refund depends on the cancellation terms displayed on that event’s listing or at checkout. If the listing does not state an attendee cancellation window, contact [business support email] as soon as possible; a refund is not guaranteed.'] },
  { heading: 'Event cancelled or rescheduled', paragraphs: ['If MGT or the event organiser cancels an event, or makes a material change that affects your booking, we will contact you using the booking details and explain the available options, including any refund that applies. The event-specific notice will state the refund eligibility and processing timeline. Insert and honour the applicable timeline here: [refund processing timeline].'] },
  { heading: 'How refunds are processed', paragraphs: ['Approved refunds are initiated to the original payment method through the payment provider. After initiation, the time for the credit to appear depends on the bank, card issuer or payment method. We will share the refund reference where available. If a payment is pending or failed but money appears debited, contact [business support email] with the payment/order reference so we can check its status.'] },
  { heading: 'How to request help', paragraphs: ['Email [business support email] with the event name, booking reference, payment/order reference, date of payment and the email or phone number used for the booking. Never include your card PIN, CVV, UPI PIN or banking password.'] },
];

export default function CancellationAndRefundPolicy() {
  return <LegalPage title="Cancellation & Refund Policy" updated="3 December 2026" intro="This policy explains how attendee cancellations, event changes and payment issues are handled for Mumbai Get Together bookings. Event listings may include additional terms that apply to that specific event." sections={sections} />;
}
