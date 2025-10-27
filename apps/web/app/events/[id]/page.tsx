import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { fetchEventById } from '../../lib/api';
import { formatDate } from '../../utils/utils';
import EventDetailClient from './EventDetailClient';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

interface EventDetailPageParams {
    id: string;
}

export default async function EventDetailPage({ params }: { params: EventDetailPageParams }) {

    const eventIdParam = params.id;
    const eventId = eventIdParam ? parseInt(eventIdParam, 10) : null;

    let event = null;
    let error: string | null = null;

    if (!eventId || isNaN(eventId)) {
        error = "Invalid Event ID provided.";

    } else {

        try {
            event = await fetchEventById(eventId);
            if (!event) {

                notFound();
            }
        } catch (err: any) {
            console.error("Error fetching initial event data on server:", err);
            error = err.message || "Failed to load event details.";

        }
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4 text-center max-w-lg mx-auto">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h1 className="text-2xl font-semibold text-red-600 mb-4">Error Loading Event</h1>
                <p className="text-gray-700 mb-6">{error}</p>
                <Link href="/events" className="text-indigo-600 hover:underline font-medium">
                    Go back to events
                </Link>
            </div>
        );
    }

    if (!event) {
        notFound();
    }

    return (
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            <Link
                href="/events"
                className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-6 group text-sm font-medium"
            >
                <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
                Back to All Events
            </Link>
            { }
            <EventDetailClient initialEvent={event} />
        </div>
    );
}