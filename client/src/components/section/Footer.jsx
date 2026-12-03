import { Link } from 'react-router-dom';
import { Camera, MessageCircle } from 'lucide-react';

const whatsappGroupUrl = import.meta.env.VITE_WHATSAPP_GROUP_URL || 'https://chat.whatsapp.com/BOBEPw427mB1MTfU7yqrXG?s=sh&p=a&mlu=4&ilr=4';
const instagramUrl = 'https://www.instagram.com/mumbaigettogether_mgt/';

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
      <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-surface-600">© 2026 Mumbai Get Together.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-medium text-surface-400">Join us</span>
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-surface-500 transition hover:text-success-green-300"><Camera className="size-3.5" aria-hidden="true" /> Instagram</a>
            <a href={whatsappGroupUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-surface-500 transition hover:text-success-green-300"><MessageCircle className="size-3.5" aria-hidden="true" /> WhatsApp</a>
          </div>
        </div>
        <nav aria-label="Site and legal links" className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-surface-500">
          {policies.map(([label, path]) => <Link key={path} to={path} className="transition hover:text-surface-200">{label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
