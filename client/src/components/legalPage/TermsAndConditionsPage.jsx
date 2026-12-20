import LegalPage from './LegalPage';

const sections = [
  {
    heading: 'About these terms',
    paragraphs: [
      'These Terms & Conditions apply when you browse Mumbai Get Together (MGT), contact us, or book an event through this website. MGT publishes and administers the event listings shown here. By placing a booking, you confirm that you have read the event information and these terms.',
      'The event listing and the price shown at checkout describe the specific experience you are booking. If event-specific instructions differ from these general terms, the event-specific instructions apply to that booking.',
    ],
  },
  {
    heading: 'Bookings and admission',
    paragraphs: [
      'A booking request is recorded when MGT saves your registration and displays a QR ticket. For paid events, admission is subject to manual verification of the Razorpay payment receipt sent to your email. Keep your ticket and receipt available for check-in. Admission is for the named attendee unless the listing expressly permits transfer.',
      'You are responsible for providing accurate name, email and mobile details. MGT uses these details to administer your booking and send event-related updates. Entry remains subject to the venue’s safety instructions and reasonable event rules.',
    ],
  },
  {
    heading: 'Prices and payment',
    paragraphs: [
      'Prices are shown in Indian rupees. The amount payable for an event is displayed before payment. After MGT saves your booking, the ticket page provides the Razorpay checkout button for any outstanding payment. MGT is responsible for the event, booking, admission and any refund due under the published policy.',
      'Payment processing takes place through Razorpay checkout and is subject to the payment provider’s terms. MGT does not request or store your card number, card security code, UPI PIN, banking password or other payment credentials. Enter payment details only in the Razorpay checkout.',
    ],
  },
  {
    heading: 'Cancellations, refunds and event changes',
    paragraphs: [
      'Attendee cancellation eligibility and refund amounts are set out in the Cancellation & Refund Policy. Please review that policy before paying. Requests must be sent using the support contact details on this page and should include the booking reference and event name.',
      'If an event is cancelled, rescheduled or materially changed, MGT will use the contact details provided with the booking to communicate the update and explain the available options. An attendee is responsible for checking the event time, venue and joining instructions before attending.',
    ],
  },
  {
    heading: 'Acceptable participation',
    paragraphs: [
      'Attendees must comply with applicable law, venue instructions and event-specific safety requirements, and treat hosts and other attendees respectfully. MGT or the event host may refuse admission or ask an attendee to leave if their conduct creates a safety risk or materially disrupts the event.',
    ],
  },
  {
    heading: 'Support and disputes',
    paragraphs: [
      'For booking, event or payment questions, contact MGT using the email or phone link below. Include the event name and booking or payment reference. MGT will review the information and respond using the contact details supplied. Nothing in these terms limits consumer rights available under applicable Indian law.',
      'These terms are governed by the laws applicable in India. Any dispute will be handled by the forums having jurisdiction under applicable law.',
    ],
  },
];

export default function TermsAndConditionsPage() {
  return <LegalPage title="Terms & Conditions" updated="3 December 2026" intro="These terms explain how MGT event listings, bookings, payments, admission and event changes work." sections={sections} />;
}
