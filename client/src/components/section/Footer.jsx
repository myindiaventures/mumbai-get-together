import { Link } from 'react-router-dom';

const policies = [
  ['About us', '/#about'],
  ['Contact us', '/contact-us'],
  ['Events & pricing', '/events'],
  ['Terms', '/terms-and-conditions'],
  ['Privacy', '/privacy-policy'],
  ['Refunds', '/cancellation-and-refund-policy'],
  ['Delivery', '/shipping-and-delivery-policy'],
];

export default function Footer() {
  return (
    <footer className="border-t border-surface-800 px-5 py-7 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-surface-600">© 2026 Mumbai Get Together.</p>
        <nav aria-label="Site and legal links" className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-surface-500">
          {policies.map(([label, path]) => <Link key={path} to={path} className="transition hover:text-surface-200">{label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
