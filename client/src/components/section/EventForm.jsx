import { useEffect, useState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { createBooking } from '../../actions/bookings';
import { clearBookingDetails, readBookingDraft, saveBookingDraft, savePendingHostedCheckout, readPendingHostedCheckout } from '../../lib/bookingStorage';
import { todayDateInputValue, validateBookingForm } from '../../lib/validation';
import { useBookingPaymentStatus } from '../../lib/useBookingPaymentStatus';
import { Button } from '../ui/button';
import { DatePicker } from '../ui/date-picker';
import { Field } from '../ui/field';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { formatPrice } from './EventCard';

const initialValues = {
  name: '',
  email: '',
  contact: '',
  dob: '',
  gender: '',
};

const digitsForIndianMobile = (value) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length > 10) digits = digits.slice(1);
  return digits.slice(0, 10);
};

export default function EventForm({ event }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => ({ ...initialValues, ...readBookingDraft(event.eventId) }));
  const [checkout, setCheckout] = useState(() => {
    const pending = readPendingHostedCheckout();
    return event.isPaid && pending?.eventId === event.eventId ? pending : null;
  });
  const rules = event.registrationRules || {};
  const asksDob = rules.minAge != null || rules.maxAge != null;
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    saveBookingDraft(event.eventId, values);
  }, [event.eventId, values]);

  const validateField = (field, value) => {
    const next = { ...values, [field]: value };
    const fieldErrors = validateBookingForm(next, rules, event.date);
    return fieldErrors[field] || '';
  };

  const updateField = (field, value, validateOnChange = touched[field]) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (validateOnChange) setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  };

  const handleBlur = (field) => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: validateField(field, values[field]) }));
  };

  const handleSubmit = async (eventFormEvent) => {
    eventFormEvent.preventDefault();
    const validationErrors = validateBookingForm(values, rules, event.date);
    setErrors(validationErrors);
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    setRequestError('');
    if (Object.keys(validationErrors).length) return;
    setSubmitting(true);
    try {
      const result = await createBooking({ name: values.name, email: values.email, contact: values.contact, eventId: event.eventId, ...(asksDob ? { dob: values.dob } : {}), ...(rules.requireGender ? { gender: values.gender } : {}) });
      if (!result?.bookingId) throw new Error('The booking service did not return a booking ID.');
      if (result.status === 'awaiting_payment') {
        const pending = { bookingId: result.bookingId, eventId: event.eventId, name: values.name, amountInRupees: result.event?.amountInRupees };
        savePendingHostedCheckout(pending);
        setCheckout(pending);
        return;
      }
      clearBookingDetails(result.bookingId, event.eventId);
      navigate(`/booking/${encodeURIComponent(result.bookingId)}`);
    } catch (error) {
      const fieldErrors = error.response?.data?.fields;
      if (fieldErrors && Object.keys(fieldErrors).length) {
        setErrors((current) => ({ ...current, ...fieldErrors }));
      } else {
        setRequestError(error.response?.data?.message || error.message || 'We could not save your booking details. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checkout) return <HostedPayment event={event} checkout={checkout} />;

  return (
    <section className="rounded-3xl border border-surface-800 bg-surface-900/70 p-5 sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Your details</p>
        <h2 className="mt-2 text-2xl font-semibold text-surface-50">Save your place</h2>
        <p className="mt-2 text-sm leading-6 text-surface-400">Enter your details to book your place.</p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Full name" required error={errors.name}>
          <Input id="name" name="name" type="text" autoComplete="name" required maxLength={100} value={values.name} aria-invalid={Boolean(errors.name)} placeholder="e.g. Asha Mehta" onChange={(eventInput) => updateField('name', eventInput.target.value)} onBlur={() => handleBlur('name')} />
        </Field>

        <Field id="email" label="Email address" required error={errors.email}>
          <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} value={values.email} aria-invalid={Boolean(errors.email)} placeholder="you@example.com" onChange={(eventInput) => updateField('email', eventInput.target.value)} onBlur={() => handleBlur('email')} />
        </Field>

        <Field id="contact" label="Mobile number" required error={errors.contact}>
          <div className="flex gap-2">
            <Select
              aria-label="Country calling code"
              className="w-[5.5rem] shrink-0 px-2"
              compact
              value="+91"
              placeholder="+91"
              options={[{ value: '+91', label: '🇮🇳 +91' }]}
              onValueChange={() => {}}
            />
            <Input id="contact" name="contact" type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={10} minLength={10} pattern="[6-9][0-9]{9}" value={values.contact} aria-invalid={Boolean(errors.contact)} placeholder="10 digit number" onChange={(eventInput) => updateField('contact', digitsForIndianMobile(eventInput.target.value))} onBlur={() => handleBlur('contact')} />
          </div>
        </Field>

        {asksDob && <Field id="dob" label="Date of birth" required error={errors.dob}>
          <DatePicker id="dob" name="dob" value={values.dob} maxValue={todayDateInputValue()} ariaInvalid={Boolean(errors.dob)} onValueChange={(value) => {
            updateField('dob', value, true);
            setTouched((current) => ({ ...current, dob: true }));
          }} />
        </Field>}
        {rules.requireGender && <Field id="gender" label="Gender" required error={errors.gender}>
          <Select id="gender" name="gender" required value={values.gender} placeholder="Select gender" options={['Male', 'Female', 'Other'].map(value => ({ value, label: value }))} onValueChange={value => updateField('gender', value)} ariaInvalid={Boolean(errors.gender)} />
        </Field>}
        {event.rules?.length > 0 && <div className="rounded-xl border border-surface-700 p-4 text-sm text-surface-300"><h3 className="mb-2 font-semibold">Event rules</h3><ul className="list-disc space-y-1 pl-5">{event.rules.map(rule => <li key={rule}>{rule}</li>)}</ul></div>}
        <p className="text-xs leading-5 text-surface-500">By continuing, you agree to our <Link className="text-surface-300 underline underline-offset-4 hover:text-surface-50" to="/terms-and-conditions">Terms</Link> and <Link className="text-surface-300 underline underline-offset-4 hover:text-surface-50" to="/privacy-policy">Privacy Policy</Link>.</p>
        {requestError && <p className="rounded-xl border border-critical-red-800 bg-critical-red-950/50 p-3 text-sm text-critical-red-200" role="alert">{requestError}</p>}
        <Button className="w-full" size="lg" type="submit" disabled={submitting}>
          {submitting ? <><LoaderCircle className="size-4 animate-spin" /> Saving booking…</> : <>{event.isPaid ? 'Continue to payment' : 'Submit booking'} <ArrowRight className="size-4" /></>}
        </Button>
      </form>
    </section>
  );
}

function HostedPayment({ event, checkout }) {
  const [paymentContainer, setPaymentContainer] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const paymentButtonId = event.razorpayPaymentButtonId;
  const verifiedAmount = useBookingPaymentStatus(checkout.bookingId, checkout.eventId);

  useEffect(() => {
    if (!paymentContainer || !paymentButtonId) return;

    const form = document.createElement('form');
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.setAttribute('data-payment_button_id', paymentButtonId);
    script.async = true;
    script.onerror = () => setLoadError(true);

    paymentContainer.appendChild(form);
    form.appendChild(script);

    return () => {
      script.onerror = null;
      form.remove();
    };
  }, [paymentContainer, paymentButtonId]);

  return <section className="rounded-3xl border border-surface-800 bg-surface-900 p-6">
    <h2 className="text-2xl font-semibold">Complete your payment</h2>
    <p className="my-4 text-sm text-surface-300">Pay {formatPrice(verifiedAmount ?? checkout.amountInRupees ?? (event.discountedPrice + (event.processingFee || 0)))} using the same email address and mobile number you registered with.</p>
    {paymentButtonId ? <div ref={setPaymentContainer} onClickCapture={() => savePendingHostedCheckout(checkout)} /> : <p role="alert">Payment is currently unavailable. Please contact support.</p>}
    {loadError && <p className="mt-3 text-sm text-critical-red-300" role="alert">The Razorpay payment button could not load. Please refresh and try again.</p>}
    <p className="mt-4 text-sm text-surface-400">Your ticket will open automatically once your payment is confirmed.</p>
    <Link className="mt-4 inline-block text-sm text-success-green-400 underline" to={`/event/${encodeURIComponent(checkout.eventId)}/q`}>Already paid? Verify payment</Link>
  </section>;
}
