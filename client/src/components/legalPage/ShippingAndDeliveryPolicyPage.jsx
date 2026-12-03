import LegalPage from './LegalPage';

const sections = [
  { heading: 'Digital event bookings', paragraphs: ['Mumbai Get Together lists event admissions and related experiences. No physical goods are shipped, so shipping fees and courier delivery do not apply.', 'The event listing and booking confirmation provide the event date, time, venue and admission information. Keep the confirmation available and follow any event-specific instructions for check-in.'] },
  { heading: 'Confirmation and access details', paragraphs: ['A booking is considered delivered when payment has been verified and the booking confirmation or admission details are made available to the contact information supplied at checkout. If you cannot find your confirmation, check your spam or promotions folder and then contact [business support email] with your payment/order reference.', 'For an online event, any access link or joining instructions will be provided in the event listing or confirmation before the event.'] },
  { heading: 'Event changes', paragraphs: ['If an event’s time, venue or delivery method changes, MGT or the event organiser will communicate the update using the booking contact details. Refund options for a cancellation or material change are described in the Cancellation & Refund Policy.'] },
  { heading: 'Payment support', paragraphs: ['Razorpay facilitates online payment processing; it does not deliver event admission. If your payment shows as successful but admission details are missing, contact MGT at [business support email]. Include the event name and payment reference, but do not share payment passwords or PINs.'] },
];

export default function ShippingAndDeliveryPolicyPage() {
  return <LegalPage title="Shipping & Delivery Policy" updated="3 December 2026" intro="Mumbai Get Together sells digital event admissions. This page explains how booking confirmations and event access details are provided." sections={sections} />;
}
