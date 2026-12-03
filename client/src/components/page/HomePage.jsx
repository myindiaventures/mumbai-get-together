import { ArrowUpRight, HeartHandshake, MapPin, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroSection from '../section/HeroSection';
import { Card, CardContent, CardTitle } from '../ui/card';
import Footer from '../section/Footer';
import Header from '../section/Header';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="flex-1 pt-16">
        <HeroSection />
        <section id="about" className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">A city made personal</p>
            <div className="mt-4 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-surface-50 sm:text-5xl">The best part of Mumbai is who you meet in it.</h2>
              <p className="max-w-2xl leading-7 text-surface-400 sm:text-lg sm:leading-8">Mumbai Get Together brings people into the same room around shared interests, good energy and experiences worth remembering. No big plan needed. Just show up curious.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[
                { icon: UsersRound, title: 'Meet beyond your feed', detail: 'Make real connections with people who are up for getting out there.' },
                { icon: HeartHandshake, title: 'Feel welcome', detail: 'Gatherings are made to make the first hello feel easy.' },
                { icon: MapPin, title: 'Find your Mumbai', detail: 'Discover local places and experiences through the people around you.' },
              ].map(({ icon: Icon, title, detail }) => <Card key={title} className="p-6 sm:p-7">
                <Icon className="size-5 text-success-green-400" aria-hidden="true" />
                <CardContent className="p-0 pt-5">
                  <CardTitle className="text-lg text-surface-100">{title}</CardTitle>
                  <p className="mt-2 text-sm leading-6 text-surface-400">{detail}</p>
                </CardContent>
              </Card>)}
            </div>
          </div>
        </section>

        <section id="upcoming" className="border-y border-surface-800 bg-surface-900/50 px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-[2rem] border border-surface-800 bg-surface-950 p-7 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">Your next story starts here</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-surface-50 sm:text-4xl">Good company is closer than you think.</h2>
              <p className="mt-4 leading-7 text-surface-400">Explore upcoming Mumbai Get Together events and find one that feels like you.</p>
            </div>
            <Link to="/events" className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-success-green-400 transition hover:text-success-green-300">Browse events <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
