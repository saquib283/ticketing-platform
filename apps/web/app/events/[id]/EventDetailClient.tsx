"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Clock, Ticket, User, Info, AlertCircle } from 'lucide-react';
import { IEvent } from '../../types/types';
import { createBooking } from '../../lib/api';
import { formatDate } from '../../utils/utils';
import BookingForm from '../../components/feature/BookingForm';
import PriceBreakdownDisplay from '../../components/feature/PriceBreakDown';
import Card from '../../components/ui/Card';

interface EventDetailClientProps {
    initialEvent: IEvent;
}

export default function EventDetailClient({ initialEvent }: EventDetailClientProps) {
    const router = useRouter();

    const [event, setEvent] = useState<IEvent>(initialEvent);

    const [isBooking, setIsBooking] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);

    const handleBookingSubmit = async (email: string, quantity: number) => {
        if (!event || isBooking) return;
        setBookingError(null);
        setIsBooking(true);
        try {
            const result = await createBooking({ eventId: event.id, userEmail: email, quantity });
            if (result.success && result.booking) {
                router.push(`/bookings/success?bookingId=${result.booking.id}`);
            } else {
                setBookingError(result.error || "Booking failed. Please try again.");
            }
        } catch (err) {
            console.error("Booking submission error:", err);
            setBookingError("An unexpected error occurred during booking.");
        } finally {
            setIsBooking(false);
        }
    };

    const ticketsRemaining = event.capacity - event.bookedTickets;

    const currentPriceForHook = event.priceBreakdown?.finalPrice ?? parseFloat(event.currentPrice);
    const initialPriceValue = !isNaN(currentPriceForHook) ? currentPriceForHook : null;

    return (
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            { }
            <div className="lg:col-span-2 space-y-6">
                { }
                <Card>
                    <h1 className="text-3xl font-bold text-indigo-700 mb-4">{event.name}</h1>
                    <p className="text-gray-600 mb-6">{event.description || "No description available."}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-700 border-t pt-4">
                        <div className="flex items-center" title="Venue">
                            <MapPin className="w-5 h-5 mr-2 text-indigo-500 flex-shrink-0" /> {event.venue}
                        </div>
                        <div className="flex items-center" title="Date and Time">
                            <Clock className="w-5 h-5 mr-2 text-indigo-500 flex-shrink-0" /> {formatDate(event.date)}
                        </div>
                        <div className={`flex items-center ${ticketsRemaining <= 0 ? 'text-red-600 font-semibold' : ''}`} title="Tickets Remaining">
                            <Ticket className="w-5 h-5 mr-2 text-indigo-500 flex-shrink-0" />
                            {ticketsRemaining > 0 ? `${ticketsRemaining.toLocaleString()} Tickets Left` : 'SOLD OUT'}
                        </div>
                        <div className="flex items-center" title="Total Capacity">
                            <User className="w-5 h-5 mr-2 text-indigo-500 flex-shrink-0" /> Capacity: {event.capacity.toLocaleString()}
                        </div>
                    </div>
                </Card>

                { }
                <Card title="Dynamic Price Breakdown">
                    { }
                    <PriceBreakdownDisplay breakdown={event.priceBreakdown} />
                </Card>
            </div>

            { }
            <div className="lg:col-span-1">
                <BookingForm
                    event={event}
                    onSubmit={handleBookingSubmit}
                    isBooking={isBooking}
                    bookingError={bookingError}
                    initialPrice={initialPriceValue}
                    eventId={event.id}
                />
            </div>
        </main>
    );
}