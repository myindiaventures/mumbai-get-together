import LegalPage from './LegalPage';

const sections = [
  {
    heading: 'Attendee cancellation schedule',
    paragraphs: [
      'Cancellation requests are measured against the scheduled event date and must be received before the event begins. The refund is calculated on the amount paid for the booking:',
    ],
    bullets: [
      '10 or more calendar days before the event: 100% refund.',
      '5 to 9 calendar days before the event: 50% refund.',
      'Less than 5 calendar days before the event, or after the event has started: no attendee-initiated refund.',
    ],
  },
  {
    heading: 'How to request a cancellation',
    paragraphs: [
      'Contact MGT using the email link or phone number below. Provide the attendee name, event name, booking reference, payment reference if available, and the email or mobile number used for the booking. The request is assessed using the time MGT receives it. MGT will confirm the cancellation and the applicable refund amount using your booking contact details.',
    ],
  },
  {
    heading: 'Event cancellation or material change',
    paragraphs: [
      'If MGT cancels an event and does not provide a replacement date, the attendee is eligible for a full refund of the amount paid. If an event is rescheduled or materially changed, MGT will notify attendees and explain the available options, including any applicable refund or transfer option.',
    ],
  },
  {
    heading: 'Refund processing',
    paragraphs: [
      'After MGT approves a refund, MGT will initiate it to the original payment method within 5 business days. The bank, card issuer or payment method may require additional time to credit the funds. MGT will provide the refund reference when available so you can follow up with your payment provider.',
      'If a payment appears debited but the booking is not confirmed, contact MGT with the payment or order reference before making another payment. MGT will check the transaction status and advise whether a refund or further action is required.',
    ],
  },
  {
    heading: 'Payment support',
    paragraphs: [
      'Refunds are handled by MGT and sent through the payment provider to the original payment method. Razorpay facilitates payment processing; it does not decide MGT’s event cancellation eligibility. Never send a card security code, UPI PIN, one-time password or banking password to request a refund.',
    ],
  },
];

export default function CancellationAndRefundPolicy() {
  return <LegalPage title="Cancellation & Refund Policy" updated="3 December 2026" intro="This policy sets out the cancellation windows, refund amounts and processing steps for Mumbai Get Together event bookings." sections={sections} />;
}
