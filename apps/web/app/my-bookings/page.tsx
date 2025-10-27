"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Ticket, AlertCircle, Search, Info } from 'lucide-react';
import { IBooking } from '../types/types';
import { fetchUserBookings } from '../lib/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import BookingListItem from '../components/feature/BookingListItem';

export default function MyBookingsPage() {

    const [userEmailInput, setUserEmailInput] = useState<string>('');

    const [searchedEmail, setSearchedEmail] = useState<string>('');

    const [bookings, setBookings] = useState<IBooking[]>([]);

    const [isLoading, setIsLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {

        if (!searchedEmail) {
            setBookings([]);
            return;
        }

        setIsLoading(true);
        setError(null);
        setBookings([]);

        fetchUserBookings(searchedEmail)
            .then(data => {

                if (Array.isArray(data)) {

                    const sortedData = data.sort((a, b) =>
                        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    );
                    setBookings(sortedData);
                } else {

                    console.error("fetchUserBookings did not return an array:", data);
                    setError("Received invalid data format from the server.");
                }
            })
            .catch(err => {

                console.error(`Error fetching bookings for ${searchedEmail}:`, err);
                setError(err.message || "Failed to load your bookings. Please try again.");
            })
            .finally(() => {
                setIsLoading(false);
            });

    }, [searchedEmail]);

    const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setSearchedEmail(userEmailInput);
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-8">
            <header className="mb-8 text-center">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">My Bookings</h1>
            </header>

            { }
            <form onSubmit={handleSearchSubmit} className="mb-8 p-4 bg-white rounded-lg shadow border flex flex-col sm:flex-row items-end gap-4">
                <div className="flex-grow w-full sm:w-auto">
                    <label htmlFor="searchEmail" className="block text-sm font-medium text-gray-700 mb-1">
                        Enter email to view bookings:
                    </label>
                    <input
                        type="email"
                        id="searchEmail"
                        value={userEmailInput}

                        onChange={(e) => setUserEmailInput(e.target.value)}
                        required
                        placeholder="your.email@example.com"
                        className="block w-full px-3 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg shadow-sm"
                        autoComplete="email"
                    />
                </div>
                <button
                    type="submit"

                    disabled={isLoading || !userEmailInput}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    <Search size={16} className="mr-2" />
                    {isLoading ? 'Searching...' : 'Search Bookings'}
                </button>
            </form>

            { }
            <div className="mt-6">
                { }
                {isLoading && (
                    <div className="flex justify-center items-center py-10">
                        <LoadingSpinner size="lg" />
                    </div>
                )}

                { }
                {!isLoading && error && (
                    <div className="flex flex-col items-center justify-center text-center p-4 bg-red-50 border border-red-200 rounded-lg">
                        <AlertCircle className="w-8 h-8 text-red-500 mb-3" />
                        <h2 className="text-lg font-semibold text-red-700 mb-1">Error Loading Bookings</h2>
                        <p className="text-red-600">{error}</p>
                    </div>
                )}

                { }
                {!isLoading && !error && searchedEmail && bookings.length === 0 && (
                    <div className="text-center py-10 px-4 bg-white rounded-lg shadow border">
                        <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-gray-700 mb-2">No Bookings Found</h2>
                        <p className="text-gray-500 mb-6">We couldn't find any bookings for <span className="font-medium">{searchedEmail}</span>.</p>
                        <Link href="/events" className="text-indigo-600 hover:underline">
                            Browse events to book tickets
                        </Link>
                    </div>
                )}

                { }
                {!isLoading && !error && !searchedEmail && bookings.length === 0 && (
                    <div className="text-center py-10 px-4 bg-white rounded-lg shadow border">
                        <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">Enter your email above to find your bookings.</p>
                    </div>
                )}

                { }
                {!isLoading && !error && bookings.length > 0 && (
                    <div className="space-y-6">
                        {bookings.map((booking) => (
                            <BookingListItem key={booking.id} booking={booking} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}