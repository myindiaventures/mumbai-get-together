import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';

export default function Header() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let upwardDistance = 0;

    const onScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY;

      if (currentScrollY <= 20) {
        upwardDistance = 0;
        setVisible(true);
      } else if (difference < 0) {
        upwardDistance += Math.abs(difference);
        if (upwardDistance >= 24) setVisible(true);
      } else if (difference > 0) {
        upwardDistance = 0;
        setVisible(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-surface-800 bg-surface-950/95 px-4 backdrop-blur transition-transform duration-300 sm:px-8 ${visible ? 'translate-y-0' : '-translate-y-full'}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-3" aria-label="Mumbai Get Together home">
          <span className="grid size-9 place-items-center rounded-xl bg-success-green-400 text-sm font-bold tracking-tight text-surface-950">M</span>
          <span className="text-xs font-semibold tracking-wide text-surface-50 sm:text-sm">MUMBAI <span className="text-success-green-400">GET TOGETHER</span></span>
        </Link>
        <Link to="/events" className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-surface-300 transition hover:bg-surface-900 hover:text-surface-50">
          <CalendarDays className="size-4 text-success-green-400" aria-hidden="true" /> Events
        </Link>
      </nav>
    </header>
  );
}
