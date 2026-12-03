import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

const HomePage = lazy(() => import('./components/page/HomePage'));
const EventsPage = lazy(() => import('./components/page/EventsPage'));
const EventPage = lazy(() => import('./components/page/EventPage'));
const PaymentReturnPage = lazy(() => import('./components/page/PaymentReturnPage'));
const PaymentSuccessRedirectPage = lazy(() => import('./components/page/PaymentSuccessRedirectPage'));
const BookingTicketPage = lazy(() => import('./components/page/BookingTicketPage'));
const ContactUsPage = lazy(() => import('./components/page/ContactUsPage'));
const TermsAndConditionsPage = lazy(() => import('./components/legalPage/TermsAndConditionsPage'));
const PrivacyPolicyPage = lazy(() => import('./components/legalPage/PrivacyPolicyPage'));
const CancellationAndRefundPolicy = lazy(() => import('./components/legalPage/CancellationAndRefundPolicy'));
const ShippingAndDeliveryPolicyPage = lazy(() => import('./components/legalPage/ShippingAndDeliveryPolicyPage'));

// loaders
import Loader from './components/ui/Loader';

const App = () => {
  return (
    <div className="min-h-screen bg-surface-950 font-rubik text-surface-100">
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/events' element={<EventsPage />} />
          <Route path='/event/:eventId/q' element={<PaymentSuccessRedirectPage />} />
          <Route path='/booking/:bookingId' element={<BookingTicketPage />} />
          <Route path='/event/:eventId' element={<EventPage />} />
          <Route path='/payment/return' element={<PaymentReturnPage />} />
          <Route path='/contact-us' element={<ContactUsPage />} />
          <Route path='/terms-and-conditions' element={<TermsAndConditionsPage />} />
          <Route path='/privacy-policy' element={<PrivacyPolicyPage />} />
          <Route path='/cancellation-and-refund-policy' element={<CancellationAndRefundPolicy />} />
          <Route path='/shipping-and-delivery-policy' element={<ShippingAndDeliveryPolicyPage />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App;
