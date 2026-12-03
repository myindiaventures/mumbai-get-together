import LegalPage from './LegalPage';

const sections = [
  {
    heading: 'Information collected',
    paragraphs: [
      'When you submit an event booking, MGT collects the name, email address, mobile number, date of birth, region or neighbourhood, and occupation information you provide, together with the event and booking identifiers. Payment order and transaction references and payment status are also used to confirm a booking. MGT does not collect your card security code, UPI PIN or banking password.',
      'The website may record campaign parameters included in a page link, such as UTM source, medium or campaign, to understand which campaign brought a visitor to an event page.',
    ],
  },
  {
    heading: 'Browser storage',
    paragraphs: [
      'While a booking is awaiting payment, the form draft and pending checkout name are stored in your browser’s local storage so they remain available while you complete Razorpay checkout. When the browser returns to the MGT thank-you page, MGT removes the draft and pending checkout details. If you leave checkout without returning, those details remain in this browser until you return or clear browser storage through your browser settings.',
    ],
  },
  {
    heading: 'How information is used',
    bullets: [
      'To create and administer event bookings, verify payments and provide admission details.',
      'To send event, schedule, venue or joining-instruction updates and respond to customer support requests.',
      'To investigate disputed or failed payments, prevent misuse and maintain transaction records.',
      'To meet applicable accounting, legal and regulatory requirements.',
    ],
  },
  {
    heading: 'When information is shared',
    paragraphs: [
      'MGT shares relevant booking details with the event host or organiser so they can manage attendance and communicate event instructions. Payment details are handled by Razorpay and the payment providers involved in the payment method you select. MGT may also use service providers that support hosting, communication and booking operations, with access limited to what is needed for their services.',
      'MGT does not sell attendee contact information. Information may be disclosed where required by law or to address fraud, security incidents, disputes or the protection of attendees and the service.',
    ],
  },
  {
    heading: 'Retention and security',
    paragraphs: [
      'MGT retains booking and transaction records for the period needed to administer events, respond to support requests, resolve disputes and meet applicable record-keeping obligations. Information that is no longer needed is deleted or de-identified where reasonably practicable.',
      'MGT uses reasonable administrative and technical safeguards for information under its control. No internet transmission or storage system can be guaranteed completely secure. Please do not send payment credentials or passwords in a support request.',
    ],
  },
  {
    heading: 'Your requests and contact',
    paragraphs: [
      'You may contact MGT to request access to or correction of booking information, or to raise a privacy concern. Include the event name and booking reference so the request can be reviewed. Some transaction records may need to be retained where required for legal, accounting or dispute-resolution purposes.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return <LegalPage title="Privacy Policy" updated="3 December 2026" intro="This policy explains how Mumbai Get Together collects, uses, stores and shares information when you browse events, make a booking or contact support." sections={sections} />;
}
