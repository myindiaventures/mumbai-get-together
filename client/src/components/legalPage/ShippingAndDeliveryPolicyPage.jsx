import LegalPage from './LegalPage';

const sections = [
  {
    heading: 'Digital event admission',
    paragraphs: [
      'Mumbai Get Together sells admission to in-person and online events. No physical goods are shipped, so shipping charges, courier delivery and physical return procedures do not apply.',
      'After payment is verified, the booking confirmation and QR ticket are displayed on the confirmation page. Save or download the ticket and keep it available for event check-in. A booking is treated as delivered when the confirmation and ticket are made available on that page.',
    ],
  },
  {
    heading: 'Event access and joining instructions',
    paragraphs: [
      'The event listing or booking confirmation contains the scheduled date, time, venue or online platform details available for that event. Online meeting links or additional entry instructions are provided by the event host where applicable. If access details are missing, contact MGT using the support details below before the event.',
    ],
  },
  {
    heading: 'Event updates',
    paragraphs: [
      'If an event’s time, venue, online platform or delivery method changes, MGT will use the contact details supplied with the booking to communicate the update. Refund options for a cancellation or material change are explained in the Cancellation & Refund Policy.',
    ],
  },
  {
    heading: 'Payment and confirmation support',
    paragraphs: [
      'Payment is completed through Razorpay checkout; MGT remains responsible for administering the booking and event. If you complete payment but do not return to the MGT thank-you page, contact MGT with the event name and payment reference so the booking can be reviewed. Do not share payment passwords, PINs or one-time passwords.',
    ],
  },
];

export default function ShippingAndDeliveryPolicyPage() {
  return <LegalPage title="Shipping & Delivery Policy" updated="3 December 2026" intro="This policy explains how MGT delivers digital event admission and access details after a booking is paid." sections={sections} />;
}
