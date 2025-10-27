import axios from 'axios';
import { IEvent, IBooking, IPriceBreakdown } from '../types/types';
import { safeParseFloat } from '../utils/utils';

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

const parsePriceBreakdown = (breakdownData: any): IPriceBreakdown | null => {

    if (!breakdownData || typeof breakdownData !== 'object' || !breakdownData.breakdown || typeof breakdownData.breakdown !== 'object') {
        console.warn("Invalid price breakdown data received:", breakdownData);
        return null;
    }
    try {

        return {
            basePrice: safeParseFloat(breakdownData.basePrice),
            finalPrice: safeParseFloat(breakdownData.finalPrice),
            floorPrice: safeParseFloat(breakdownData.floorPrice),
            ceilingPrice: safeParseFloat(breakdownData.ceilingPrice),
            breakdown: {

                time: {
                    adjustment: safeParseFloat(breakdownData.breakdown.time?.adjustment),
                    weight: safeParseFloat(breakdownData.breakdown.time?.weight),
                    applied: safeParseFloat(breakdownData.breakdown.time?.applied),
                },
                demand: {
                    adjustment: safeParseFloat(breakdownData.breakdown.demand?.adjustment),
                    weight: safeParseFloat(breakdownData.breakdown.demand?.weight),
                    applied: safeParseFloat(breakdownData.breakdown.demand?.applied),
                },
                inventory: {
                    adjustment: safeParseFloat(breakdownData.breakdown.inventory?.adjustment),
                    weight: safeParseFloat(breakdownData.breakdown.inventory?.weight),
                    applied: safeParseFloat(breakdownData.breakdown.inventory?.applied),
                },
                totalAdjustment: safeParseFloat(breakdownData.breakdown.totalAdjustment),
                rawPrice: safeParseFloat(breakdownData.breakdown.rawPrice),
            },
        };
    } catch (e) {

        console.error("Error parsing price breakdown structure:", e, breakdownData);
        return null;
    }
};

export const fetchEvents = async (): Promise<IEvent[]> => {
    try {
        const response = await apiClient.get<any[]>('/events');

        if (!Array.isArray(response.data)) {
            console.error("API Error: /events did not return an array:", response.data);
            throw new Error('Received invalid data format for events list.');
        }

        return response.data.map((event: any): IEvent => ({
            ...event,
            date: new Date(event.date),

            capacity: parseInt(event.capacity, 10) || 0,
            bookedTickets: parseInt(event.bookedTickets, 10) || 0,
            ticketsRemaining: parseInt(event.ticketsRemaining, 10) || 0,

            priceBreakdown: undefined,
        }));
    } catch (error) {
        console.error('Error fetching events:', error);

        throw new Error('Failed to fetch events. Please check the connection or try again later.');
    }
};

export const fetchEventById = async (id: number): Promise<IEvent | null> => {
    if (isNaN(id) || id <= 0) {
        console.error("Invalid event ID requested:", id);
        return null;
    }
    try {
        const response = await apiClient.get<any>(`/events/${id}`);
        const eventData = response.data;

        if (!eventData || typeof eventData !== 'object' || typeof eventData.id === 'undefined') {
            console.error(`API Error: /events/${id} returned invalid data:`, eventData);
            throw new Error(`Received invalid data for event ${id}.`);
        }

        return {
            ...eventData,
            date: new Date(eventData.date),
            capacity: parseInt(eventData.capacity, 10) || 0,
            bookedTickets: parseInt(eventData.bookedTickets, 10) || 0,
            ticketsRemaining: parseInt(eventData.ticketsRemaining, 10) || 0,

            priceBreakdown: parsePriceBreakdown(eventData.priceBreakdown),
        };
    } catch (error: any) {

        if (axios.isAxiosError(error) && error.response?.status === 404) {
            console.warn(`Event ${id} not found (404).`);
            return null;
        }

        console.error(`Error fetching event ${id}:`, error);
        throw new Error(`Failed to fetch details for event ${id}.`);
    }
};

interface CreateBookingPayload {
    eventId: number;
    userEmail: string;
    quantity: number;
}

interface CreateBookingResponse {
    success: boolean;
    booking?: IBooking;
    error?: string;
}

export const createBooking = async (payload: CreateBookingPayload): Promise<CreateBookingResponse> => {
    try {

        const response = await apiClient.post<IBooking>('/bookings', payload);

        return { success: true, booking: response.data };
    } catch (error: any) {
        console.error('Error creating booking:', error);

        const errorMessage = axios.isAxiosError(error)

            ? error.response?.data?.message || `Booking failed (Status code: ${error.response?.status})`
            : 'An unexpected error occurred during booking.';

        return { success: false, error: errorMessage };
    }
};

export const fetchBookingById = async (id: number): Promise<IBooking | null> => {
    if (isNaN(id) || id <= 0) {
        console.error("Invalid booking ID requested:", id);
        return null;
    }
    try {

        const response = await apiClient.get<IBooking>(`/bookings/${id}`);
        const bookingData = response.data;
        if (!bookingData || typeof bookingData !== 'object' || typeof bookingData.id === 'undefined') {
            console.error(`API Error: /bookings/${id} returned invalid data:`, bookingData);
            throw new Error(`Received invalid data for booking ${id}.`);
        }

        return bookingData;

    } catch (error: any) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
            console.warn(`Booking ${id} not found (404).`);
            return null;
        }
        console.error(`Error fetching booking ${id}:`, error);
        throw new Error(`Failed to fetch details for booking ${id}.`);
    }
}

export const fetchUserBookings = async (email: string): Promise<IBooking[]> => {

    if (!email || !email.includes('@')) {
        console.error("Invalid email provided for fetching bookings:", email);
        return [];
    }
    try {

        const response = await apiClient.get<IBooking[]>('/bookings', { params: { userEmail: email } });

        if (!Array.isArray(response.data)) {
            console.error("API Error: /bookings?userEmail= did not return an array:", response.data);
            throw new Error("Received invalid data format for user bookings.");
        }

        return response.data.map(booking => ({
            ...booking,

            event: booking.event ? { ...booking.event, date: new Date(booking.event.date) } : undefined,
        }));
    } catch (error) {
        console.error(`Error fetching bookings for ${email}:`, error);
        throw new Error('Failed to fetch your bookings. Please try again later.');
    }
}