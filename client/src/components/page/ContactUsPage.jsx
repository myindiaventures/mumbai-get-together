import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../section/Footer';
import Header from '../section/Header';

export default function ContactUsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-12 pt-20 sm:px-8 sm:pb-16 sm:pt-24">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-surface-400 transition hover:text-surface-50"><ArrowLeft className="size-4" aria-hidden="true" /> Back home</Link>
        <section className="mt-10 rounded-3xl border border-surface-800 bg-surface-900 p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">Mumbai Get Together</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-surface-50 sm:text-5xl">Contact us</h1>
          <p className="mt-4 max-w-2xl leading-7 text-surface-400">For event, booking, payment, cancellation or privacy questions, contact our support team. Include the event name and booking or payment reference when relevant. Never send card security codes, UPI PINs, one-time passwords or banking passwords.</p>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-surface-800 bg-surface-950 p-5">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-surface-300"><Mail className="size-4 text-success-green-400" /> Email support</dt>
              <dd className="mt-3"><a href="mailto:Mumbaigettogether@gmail.com" className="break-all text-success-green-300 underline underline-offset-4 hover:text-success-green-200">Mumbaigettogether@gmail.com</a></dd>
            </div>
            <div className="rounded-2xl border border-surface-800 bg-surface-950 p-5">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-surface-300"><Phone className="size-4 text-success-green-400" /> Phone support</dt>
              <dd className="mt-3"><a href="tel:+919920542330" className="text-success-green-300 underline underline-offset-4 hover:text-success-green-200">+91 99205 42330</a></dd>
            </div>
            <div className="rounded-2xl border border-surface-800 bg-surface-950 p-5 sm:col-span-2">
              <dt className="inline-flex items-center gap-2 text-sm font-medium text-surface-300"><MapPin className="size-4 text-success-green-400" /> Mumbai Get Together · Operational address</dt>
              <dd className="mt-3 leading-6 text-surface-200">39/503, Ambe Darshan Choice, Pantnagar, Ghatkopar (E), Mumbai, 400077, Maharashtra</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm leading-6 text-surface-500">For event prices and availability, see <Link className="text-success-green-300 underline underline-offset-4 hover:text-success-green-200" to="/events">Events & pricing</Link>. See the <Link className="text-success-green-300 underline underline-offset-4 hover:text-success-green-200" to="/cancellation-and-refund-policy">Cancellation & Refund Policy</Link> for cancellation windows and refund processing.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
