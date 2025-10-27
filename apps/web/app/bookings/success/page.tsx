"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, AlertCircle, Ticket, Calendar, Info, Loader2 } from 'lucide-react';
import { IBooking, IEvent } from '../../types/types';
import { fetchBookingById, fetchEventById } from '../../lib/api';
import { formatDate, safeParseFloat } from '../../utils/utils';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Card from '../../components/ui/Card';

function SuccessContent() {
    const searchParams = useSearchParams();
    const bookingIdParam = searchParams.get('bookingId');

    const [booking, setBooking] = useState<IBooking | null>(null);
    const [event, setEvent] = useState<IEvent | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {

        if (!bookingIdParam) {
            setError("Booking ID not found in URL.");
            setIsLoading(false);
            return;
        }
        const bookingId = parseInt(bookingIdParam, 10);
        if (isNaN(bookingId)) {
            setError("Invalid Booking ID format.");
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        setBooking(null);
        setEvent(null);

        fetchBookingById(bookingId)
            .then(bookingData => {
                if (bookingData) {
                    setBooking(bookingData);

                    return fetchEventById(bookingData.eventId);
                } else {

                    throw new Error("Booking details not found. It may have been cancelled or the ID is incorrect.");
                }
            })
            .then(eventData => {

                if (eventData) {
                    setEvent(eventData);
                } else {

                    console.warn(`Event details for Booking ID ${bookingId} could not be found.`);
                }
            })
            .catch(err => {
                console.error("Error fetching booking/event confirmation details:", err);
                setError(err.message || "Failed to load booking confirmation.");
            })
            .finally(() => {
                setIsLoading(false);
            });

    }, [bookingIdParam]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-6">
                <LoadingSpinner size="lg" />
                <p className="mt-4 text-gray-600">Loading your booking confirmation...</p>
            </div>
        );
    }

    if (error || !booking) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-6">
                <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
                <h1 className="text-2xl font-semibold text-red-700 mb-2">Booking Confirmation Error</h1>
                <p className="text-gray-700 mb-6">{error || "Could not retrieve booking details."}</p>
                <Link href="/events" className="text-indigo-600 hover:underline">
                    Browse other events
                </Link>
            </div>
        );
    }

    const pricePaidPerTicket = (safeParseFloat(booking.pricePaid) / (booking.quantity || 1)).toFixed(2);
    const totalPaid = safeParseFloat(booking.pricePaid).toFixed(2);

    const currentEventPrice = event?.priceBreakdown?.finalPrice?.toFixed(2);
    const priceDifference = (currentEventPrice && booking.quantity > 0)
        ? (safeParseFloat(booking.pricePaid) / booking.quantity - parseFloat(currentEventPrice)).toFixed(2)
        : null;

    return (
        <Card className="max-w-2xl mx-auto mt-10 p-0"> { }
            <div className="p-6 md:p-10"> { }
                <div className="text-center mb-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Booking Confirmed!</h1>
                    <p className="text-gray-600">Thank you! Your tickets are booked.</p>
                </div>

                { }
                <div className="space-y-4 border-t border-b py-6 mb-6 text-sm">
                    <div className="flex justify-between">
                        <span className="font-semibold text-gray-700 w-1/3">Booking ID:</span>
                        <span className="text-gray-800 font-mono text-xs bg-gray-100 px-2 py-1 rounded">#{booking.id}</span>
                    </div>
                    { }
                    {event && (
                        <>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700 w-1/3">Event:</span>
                                <span className="text-gray-800 text-right">{event.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700 w-1/3">Date:</span>
                                <span className="text-gray-800 text-right">{formatDate(event.date)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-semibold text-gray-700 w-1/3">Venue:</span>
                                <span className="text-gray-800 text-right">{event.venue}</span>
                            </div>
                        </>
                    )}
                    <div className="flex justify-between">
                        <span className="font-semibold text-gray-700 w-1/3">Email:</span>
                        <span className="text-gray-800">{booking.userEmail}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold text-gray-700 w-1/3">Quantity:</span>
                        <span className="text-gray-800">{booking.quantity} ticket(s)</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold text-gray-700 w-1/3">Price / Ticket:</span>
                        <span className="text-gray-800">${pricePaidPerTicket}</span>
                    </div>
                    { }
                    <div className="flex justify-between items-baseline pt-4 border-t mt-4">
                        <span className="text-lg font-bold text-gray-700">Total Price Paid:</span>
                        <span className="text-xl font-bold text-indigo-700">${totalPaid}</span>
                    </div>
                </div>

                { }
                {currentEventPrice && priceDifference !== null && (
                    <div className="text-sm text-center text-gray-500 mb-8 p-3 bg-gray-50 rounded-md border">
                        <p>Current price per ticket is ${currentEventPrice}.</p>
                        {parseFloat(priceDifference) !== 0 && (
                            <p className={`mt-1 font-medium ${parseFloat(priceDifference) < 0 ? 'text-green-600' : 'text-red-600'}`}>
                                { }
                                You paid ${Math.abs(parseFloat(priceDifference)).toFixed(2)} {parseFloat(priceDifference) < 0 ? 'less' : 'more'} than the current price per ticket.
                            </p>
                        )}
                        {parseFloat(priceDifference) === 0 && (
                            <p className="mt-1 font-medium text-gray-600">You paid the current price per ticket.</p>
                        )}
                    </div>
                )}

                { }
                <div className="text-center space-y-3 sm:space-y-0 sm:space-x-4">
                    <Link href="/my-bookings" className="inline-block text-indigo-600 hover:underline font-medium text-sm">
                        View All My Bookings
                    </Link>
                    <Link href="/events" className="inline-block px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-sm hover:bg-indigo-700 transition duration-300 text-sm">
                        Find More Events
                    </Link>
                </div>
            </div>
        </Card>
    );
}

export default function BookingSuccessPageWrapper() {
    return (

        <Suspense fallback={<Loading />}>
            <SuccessContent />
        </Suspense>
    );
}

function Loading() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-6">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">Loading confirmation...</p>
        </div>
    );
}