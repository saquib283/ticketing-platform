// app/page.tsx
import React from 'react';
import Link from 'next/link';
// Removed ListChecks
import { Ticket, CalendarCheck, User, ArrowRight, TrendingUp } from 'lucide-react';
// Use relative path for components
import { NavCard } from './components/feature/NavigationCard';

/**
 * --- HomePage Component (/) ---
 */
export default function HomePage() {

  return (
    <div className="min-h-screen flex flex-col">

      {/* 1. Hero Section */}
      <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Ticket className="w-16 h-16 text-indigo-200 mb-6 mx-auto" />
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-4">
            Smarter Pricing for Live Events.
          </h2>
          <p className="text-xl md:text-2xl text-indigo-100 mb-10 max-w-3xl mx-auto">
            Book tickets with transparent, real-time pricing that adjusts automatically based on demand, time, and availability.
          </p>

          {/* 2. Primary CTA */}
          <Link
            href="/events"
            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-lg font-bold rounded-lg shadow-xl text-indigo-700 bg-white hover:bg-gray-100 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-700"
            aria-label="View all upcoming events"
          >
            Find Events Now
            <TrendingUp className="w-5 h-5 ml-2" />
          </Link>
        </div>
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#FFF 1px, transparent 1px)', backgroundSize: '15px 15px' }}></div>
      </section>

      {/* 3. Key Pages / Feature Links Section */}
      <section id="features-section" className="py-20 md:py-28 bg-gray-50 flex-grow">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"> {/* Adjusted max-width */}
          <div className="text-center mb-16">
            <span className="text-indigo-600 text-sm font-semibold uppercase tracking-widest">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2">Your Ticketing Journey</h2>
            <p className="mt-4 text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Follow these simple steps to find and secure your tickets.
            </p>
          </div>

          {/* Navigation Cards Grid - Changed grid columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <NavCard
              icon={<CalendarCheck size={28} className="text-indigo-500" />}
              title="1. Browse Events"
              description="Explore all upcoming events. See current prices and how many tickets are left."
              href="/events"
            />
            {/* REMOVED "Check Detail" Card */}
            <NavCard
              icon={<Ticket size={28} className="text-indigo-500" />}
              title="2. Book Tickets"
              description="Select your quantity and book your tickets securely with the current dynamic price locked in."
              href="/events" // Link to events list, user selects specific event there
            />
            <NavCard
              icon={<User size={28} className="text-indigo-500" />}
              title="3. My Bookings"
              description="Easily access your booking history and review details of your purchased tickets anytime."
              href="/my-bookings"
            />
          </div>
        </div>
      </section>

      {/* Footer is handled by layout.tsx */}
    </div>
  );
};