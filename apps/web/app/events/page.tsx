import { Suspense } from 'react';

import { fetchEvents } from '../lib/api';
import EventCard from '../components/feature/EventCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { AlertCircle } from 'lucide-react';
import { IEvent } from '../types/types';

async function EventListContent() {

    let events: IEvent[] = [];
    let error: string | null = null;

    try {

        events = await fetchEvents();
    } catch (err: any) {
        console.error("Failed to load events:", err);

        error = "Could not fetch events at this time. Please try again later.";
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-4 bg-red-50 border border-red-200 rounded-lg max-w-2xl mx-auto">
                <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
                <h2 className="text-xl font-semibold text-red-700 mb-2">Error Loading Events</h2>
                <p className="text-red-600">{error}</p>
            </div>
        );
    }

    if (!error && events.length === 0) {
        return (
            <p className="text-center text-gray-500 text-lg">No upcoming events found.</p>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            { }
            {events.map((event) => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
    );
}

export default function EventListPage() {
    return (
        <div className="max-w-6xl mx-auto p-4 sm:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800">Upcoming Events</h1>
            </header>

            { }
            <Suspense fallback={<EventListLoading />}>

                <EventListContent />
            </Suspense>
        </div>
    );
}

function EventListLoading() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            { }
            {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow-md border border-gray-200 h-[250px] animate-pulse">
                    <div className="p-5 flex flex-col h-full">
                        { }
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                        <div className="mt-auto border-t pt-3 flex justify-between items-center">
                            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}