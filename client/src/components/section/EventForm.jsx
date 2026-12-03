import { useEffect, useRef, useState } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createBooking } from '../../actions/bookings';
import { readBookingDraft, saveBookingDraft, savePendingHostedCheckout } from '../../lib/bookingStorage';
import { todayDateInputValue, validateBookingForm } from '../../lib/validation';
import { Button } from '../ui/button';
import { DatePicker } from '../ui/date-picker';
import { Field } from '../ui/field';
import { Input } from '../ui/input';
import { Select } from '../ui/select';

const initialValues = {
  name: '',
  email: '',
  contact: '',
  dob: '',
  region: '',
  occupation: '',
};

const digitsForIndianMobile = (value) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length > 10) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length > 10) digits = digits.slice(1);
  return digits.slice(0, 10);
};

export default function EventForm({ event }) {
  const [values, setValues] = useState(() => readBookingDraft(event.eventId) || initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [paymentReady, setPaymentReady] = useState(false);
  const [paymentHint, setPaymentHint] = useState('');
  const [paymentScriptLoaded, setPaymentScriptLoaded] = useState(false);
  const paymentFormRef = useRef(null);
  const paymentTriggeredRef = useRef(false);

  useEffect(() => {
    saveBookingDraft(event.eventId, values);
  }, [event.eventId, values]);

  useEffect(() => {
    if (!paymentFormRef.current || !event.razorpayPaymentButtonId) return undefined;
    const form = paymentFormRef.current;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.dataset.payment_button_id = event.razorpayPaymentButtonId;
    script.async = true;
    script.onload = () => setPaymentScriptLoaded(true);
    script.onerror = () => setPaymentHint('The Razorpay payment button could not load. Please refresh and try again.');
    form.appendChild(script);

    return () => {
      script.remove();
      form.replaceChildren();
    };
  }, [event.razorpayPaymentButtonId]);

  useEffect(() => {
    if (!paymentReady || !paymentScriptLoaded || paymentTriggeredRef.current) return;
    let attempts = 0;
    const interval = window.setInterval(() => {
      const button = paymentFormRef.current?.querySelector('button, input[type="submit"], [role="button"]');
      if (button) {
        window.clearInterval(interval);
        paymentTriggeredRef.current = true;
        button.click();
        setPaymentHint('If checkout did not open, use the Razorpay button below.');
      } else if (++attempts >= 30) {
        window.clearInterval(interval);
        setPaymentHint('Your details are saved on this device. Use the Razorpay button below to continue.');
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [paymentReady, paymentScriptLoaded]);

  const validateField = (field, value) => {
    const next = { ...values, [field]: value };
    const fieldErrors = validateBookingForm(next);
    return fieldErrors[field] || '';
  };

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (touched[field]) setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  };

  const handleBlur = (field) => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: validateField(field, values[field]) }));
  };

  const handleSubmit = async (eventFormEvent) => {
    eventFormEvent.preventDefault();
    const validationErrors = validateBookingForm(values);
    setErrors(validationErrors);
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    setRequestError('');
    if (Object.keys(validationErrors).length) return;
    if (!event.razorpayPaymentButtonId) {
      setRequestError('Payments are not configured for this event. Please contact support.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createBooking({ ...values, eventId: event.eventId });
      if (!result?.bookingId) throw new Error('The booking service did not return a booking ID.');

      savePendingHostedCheckout({
        bookingId: result.bookingId,
        eventId: event.eventId,
        name: values.name.trim(),
        profile: { ...values, name: values.name.trim(), email: values.email.trim() },
      });
      paymentTriggeredRef.current = false;
      setPaymentReady(true);
      setPaymentHint(paymentScriptLoaded ? 'Booking ID received. Opening Razorpay checkout…' : 'Booking ID received. Preparing Razorpay checkout…');
    } catch (error) {
      setRequestError(error.response?.data?.message || error.message || 'We could not save your booking details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-surface-800 bg-surface-900/70 p-5 sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Your details</p>
        <h2 className="mt-2 text-2xl font-semibold text-surface-50">Save your place</h2>
        <p className="mt-2 text-sm leading-6 text-surface-400">Add the details for your event booking. Your phone number should be a 10 digit Indian mobile number.</p>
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

        <Field id="dob" label="Date of birth" required error={errors.dob}>
          <DatePicker
            id="dob"
            name="dob"
            required
            value={values.dob}
            maxValue={todayDateInputValue()}
            ariaInvalid={Boolean(errors.dob)}
            onValueChange={(value) => {
              updateField('dob', value);
              setTouched((current) => ({ ...current, dob: true }));
              setErrors((current) => ({ ...current, dob: validateField('dob', value) }));
            }}
          />
        </Field>

        <Field id="region" label="Your region or neighbourhood" required error={errors.region}>
          <Input id="region" name="region" type="text" autoComplete="address-level2" required minLength={2} maxLength={100} value={values.region} aria-invalid={Boolean(errors.region)} placeholder="e.g. Bandra West" onChange={(eventInput) => updateField('region', eventInput.target.value)} onBlur={() => handleBlur('region')} />
        </Field>

        <Field id="occupation" label="Which best describes you?" required error={errors.occupation}>
          <Select
            id="occupation"
            name="occupation"
            required
            value={values.occupation}
            ariaInvalid={Boolean(errors.occupation)}
            placeholder="Select one"
            options={[
              { value: 'Working Professional', label: 'Working Professional' },
              { value: 'Student', label: 'Student' },
              { value: 'Both', label: 'Both' },
            ]}
            onValueChange={(value) => updateField('occupation', value)}
            onBlur={() => handleBlur('occupation')}
          />
        </Field>

        <p className="text-xs leading-5 text-surface-500">By continuing, you agree to our <Link className="text-surface-300 underline underline-offset-4 hover:text-surface-50" to="/terms-and-conditions">Terms</Link> and <Link className="text-surface-300 underline underline-offset-4 hover:text-surface-50" to="/privacy-policy">Privacy Policy</Link>.</p>
        {requestError && <p className="rounded-xl border border-critical-red-800 bg-critical-red-950/50 p-3 text-sm text-critical-red-200" role="alert">{requestError}</p>}
        <Button className="w-full" size="lg" type="submit" disabled={submitting || paymentReady}>
          {submitting ? <><LoaderCircle className="size-4 animate-spin" /> Saving booking…</> : paymentReady ? <>Booking saved <ArrowRight className="size-4" /></> : <>Continue to payment <ArrowRight className="size-4" /></>}
        </Button>
      </form>
      <div className={paymentReady ? 'mt-4 space-y-3 rounded-2xl border border-surface-700 bg-surface-950 p-4' : 'absolute left-[-10000px] top-auto h-px w-px overflow-hidden'} aria-live="polite">
        {paymentReady && <p className="text-sm text-surface-300">Booking ID received. Complete your payment to open your ticket.</p>}
        <form ref={paymentFormRef} aria-label="Razorpay payment" />
        {paymentReady && paymentHint && <p className="text-xs text-surface-400">{paymentHint}</p>}
      </div>
    </section>
  );
}
