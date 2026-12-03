import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import MadeForGoodCompanyArtwork from './MadeForGoodCompanyArtwork';

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-surface-950 px-5 pb-16 pt-8 text-surface-100 sm:px-8 sm:pb-24 sm:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-12 -z-10 size-[34rem] rounded-full bg-success-green-500/10 blur-3xl" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="py-8 sm:py-12">
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] text-surface-50 sm:text-6xl lg:text-7xl">
            Mumbai feels better <span className="text-success-green-400">together.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-surface-400 sm:text-lg sm:leading-8">
            Find your people, step out of the usual routine, and make room for moments that turn a city into a community.
          </p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <MadeForGoodCompanyArtwork />
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-7xl">
        <Button href="/events" size="lg" className="group w-full justify-center">
          Find your next gathering <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Button>
      </div>
      <div className="mx-auto mt-12 max-w-7xl border-t border-surface-800 pt-6 text-xs uppercase tracking-[0.18em] text-surface-600 sm:mt-16">A city of millions. A moment to meet.</div>
    </section>
  );
}
