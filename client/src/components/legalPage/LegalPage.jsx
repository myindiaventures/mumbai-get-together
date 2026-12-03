import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../section/Header';
import Footer from '../section/Footer';

export default function LegalPage({ title, updated, intro, sections }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="flex-1 px-5 pb-12 pt-20 sm:px-8 sm:pb-16 sm:pt-24">
        <div className="mx-auto max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-surface-400 transition hover:text-surface-50">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Mumbai Get Together
        </Link>
        <header className="mt-12 border-b border-surface-800 pb-8 sm:mt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">Mumbai Get Together · Policies</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-surface-50 sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm text-surface-500">Last updated: {updated}</p>
          <p className="mt-6 max-w-3xl text-base leading-7 text-surface-300">{intro}</p>
        </header>
        <div className="divide-y divide-surface-800">
          {sections.map(({ heading, paragraphs, bullets }) => (
            <section key={heading} className="py-8">
              <h2 className="text-lg font-semibold text-surface-100">{heading}</h2>
              {paragraphs?.map((paragraph) => <p key={paragraph} className="mt-3 leading-7 text-surface-400">{paragraph}</p>)}
              {bullets && <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-surface-400">{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
            </section>
          ))}
        </div>
        <section className="mt-4 rounded-2xl border border-surface-800 bg-surface-900 p-5 sm:p-6" aria-label="Merchant contact details">
          <h2 className="font-semibold text-surface-100">Merchant & support details</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-surface-500">Legal business name</dt><dd className="mt-1 text-surface-200">[Add registered business name]</dd></div>
            <div><dt className="text-surface-500">Business address</dt><dd className="mt-1 text-surface-200">[Add full business address]</dd></div>
            <div><dt className="text-surface-500">Support email</dt><dd className="mt-1 text-surface-200">[Add monitored support email]</dd></div>
            <div><dt className="text-surface-500">Support phone</dt><dd className="mt-1 text-surface-200">[Add customer support phone]</dd></div>
          </dl>
        </section>
        <div className="mt-4 rounded-2xl border border-warning-orange-700 bg-warning-orange-950/40 p-5 text-sm leading-6 text-warning-orange-100">
          Business setup note: replace the bracketed business details and refund processing timeline with verified information before accepting live payments.
        </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
