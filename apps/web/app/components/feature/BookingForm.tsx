"use client";

import React, { useState, useMemo, ChangeEvent, FormEventHandler, useEffect } from 'react';
import { IEvent } from '../../types/types';
import useEventPricePolling from '../../hooks/useEventPricePolling';
import LoadingSpinner from '../ui/LoadingSpinner';
import { ArrowRight } from 'lucide-react';

interface BookingFormProps {
    event: IEvent;
    onSubmit: (email: string, quantity: number) => Promise<void>;
    isBooking: boolean;
    bookingError: string | null;
    initialPrice: number | null;
    eventId: number;
}

export default function BookingForm({
    event,
    onSubmit,
    isBooking,
    bookingError,
    initialPrice,
    eventId
}: BookingFormProps) {

    const [quantity, setQuantity] = useState(1);

    const [userEmail, setUserEmail] = useState("");

    const { currentPrice, isLoadingPrice } = useEventPricePolling(eventId, initialPrice);

    const ticketsRemaining = event.capacity - event.bookedTickets;

    const maxSelectableQuantity = Math.max(0, Math.min(10, ticketsRemaining));

    useEffect(() => {

        const initialQty = maxSelectableQuantity > 0 ? 1 : 0;
        setQuantity(initialQty);

        if (quantity > maxSelectableQuantity) {
            setQuantity(maxSelectableQuantity);
        }

    }, [maxSelectableQuantity]);

    const totalPrice = useMemo(() => {

        if (currentPrice === null || quantity <= 0 || maxSelectableQuantity <= 0) return '0.00';

        return (currentPrice * quantity).toFixed(2);
    }, [currentPrice, quantity, maxSelectableQuantity]);

    const handleQuantityChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setQuantity(Number(e.target.value));
    };

    const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();

        if (isBooking || !userEmail || quantity <= 0 || currentPrice === null || maxSelectableQuantity <= 0) {
            console.log("Booking submission prevented due to validation failure.");
            return;
        }
        onSubmit(userEmail, quantity);
    };

    return (
        <form onSubmit={handleSubmit} className="sticky top-6 bg-white p-6 rounded-xl shadow-2xl border border-indigo-200">
            <h3 className="text-2xl font-bold text-indigo-700 mb-4">Book Your Tickets</h3>

            { }
            <div className="mb-6 p-4 rounded-lg bg-indigo-50 border border-indigo-200 relative overflow-hidden min-h-[90px] flex flex-col justify-center">
                { }
                {isLoadingPrice && (
                    <div className="absolute inset-0 bg-indigo-50 bg-opacity-70 flex items-center justify-center rounded-lg z-10">
                        <LoadingSpinner size="sm" />
                    </div>
                )}
                <p className="text-sm text-indigo-600 font-medium mb-1">Price Per Ticket (Real-Time):</p>
                <span className="text-4xl font-extrabold text-green-700 transition-colors duration-300 block text-center">
                    { }
                    {currentPrice !== null ? `$${currentPrice.toFixed(2)}` : 'Loading...'}
                </span>
            </div>

            { }
            <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                </label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    required
                    placeholder="your.email@example.com"
                    className="block w-full px-3 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg shadow-sm"
                    autoComplete="email"
                />
            </div>

            { }
            <div className="mb-6">
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                </label>
                <select
                    id="quantity"
                    name="quantity"
                    value={quantity}
                    onChange={handleQuantityChange}

                    disabled={maxSelectableQuantity <= 0}
                    className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                    { }
                    {maxSelectableQuantity > 0 ? (
                        [...Array(maxSelectableQuantity).keys()].map(i => (
                            <option key={i + 1} value={i + 1}>{i + 1}</option>
                        ))
                    ) : (

                        <option value="0" disabled>0</option>
                    )}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                    { }
                    {ticketsRemaining >= 0 ?
                        (ticketsRemaining === 0 ? 'SOLD OUT' : `Max ${maxSelectableQuantity} per order. ${ticketsRemaining} left.`)
                        : 'Availability N/A'
                    }
                </p>
            </div>

            { }
            <div className="flex justify-between items-center border-t pt-4 mt-4">
                <span className="text-xl font-semibold text-gray-800">Total Price:</span>
                <span className="text-2xl font-extrabold text-indigo-700">${totalPrice}</span>
            </div>

            { }
            {bookingError && (
                <div className="mt-4 p-3 text-center bg-red-100 text-red-700 rounded-lg text-sm border border-red-200">
                    {bookingError}
                </div>
            )}

            { }
            <button
                type="submit"

                disabled={isBooking || isLoadingPrice || maxSelectableQuantity <= 0 || quantity <= 0 || !userEmail || currentPrice === null}
                className="mt-6 w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-300"
            >
                { }
                {isBooking ? (
                    <>
                        { }
                        <LoadingSpinner size="sm" className="mr-2" color="border-white" />
                        Booking...
                    </>
                ) : ticketsRemaining <= 0 ? (
                    'SOLD OUT'
                ) : (
                    <>
                        Book Now <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                )}
            </button>
        </form>
    );
}