import LegalPage from './LegalPage';

const sections = [
  { heading: 'Information we collect', paragraphs: ['When you enquire or book an event, MGT may collect your name, email address, mobile number, event and booking details, and any information you choose to provide. Campaign parameters such as UTM source, medium and campaign may also be recorded to understand how visitors find an event.', 'When you pay online, Razorpay and the selected payment provider process payment instrument details. MGT receives payment and order references and the status needed to verify your booking; do not send card, bank or UPI credentials to MGT.'] },
  { heading: 'How we use information', bullets: ['To create and manage bookings, verify payment, support entry and send event updates.', 'To respond to questions, investigate payment or booking problems, and protect the service against misuse.', 'To understand site and campaign performance and meet applicable legal or accounting obligations.'] },
  { heading: 'Sharing and payment processing', paragraphs: ['We share only the information needed with event organisers, service providers supporting our booking operations, and payment processors such as Razorpay. Razorpay processes payments under its own terms and privacy policy. We do not sell booking contact details.', 'Payment providers, banks and card networks may process information under their own privacy notices and applicable rules. Please review the provider’s terms presented during payment.'] },
  { heading: 'Retention and security', paragraphs: ['We keep booking and transaction records for as long as needed to provide the service, resolve disputes and meet applicable record-keeping requirements. We use reasonable safeguards for the information we control. No online transmission or storage method can be guaranteed completely secure.'] },
  { heading: 'Your choices and contact', paragraphs: ['You may ask to access, correct or delete personal information by writing to [business privacy/support email]. Some transaction records may need to be retained where required for legal, accounting or dispute-resolution purposes. Include enough information to identify your booking, but never include payment passwords, PINs or full card details.'] },
];

export default function PrivacyPolicyPage() {
  return <LegalPage title="Privacy Policy" updated="3 December 2026" intro="This policy describes how Mumbai Get Together (MGT) handles information when you browse event listings, contact us or make a booking." sections={sections} />;
}
