import { Request, Response } from 'express';
import { BookingsService } from '../services/bookings.service';
import { NotFoundError, ConflictError } from '../errors';
import { z } from 'zod';

const createBookingSchema = z.object({
    eventId: z.number().int().positive(),
    userEmail: z.string().email(),
    quantity: z.number().int().positive(),
});

export const createBookingsController = (bookingsService: BookingsService) => ({

    createBooking: async (req: Request, res: Response) => {
        try {
            const validationResult = createBookingSchema.safeParse(req.body);
            if (!validationResult.success) {
                return res.status(400).json({
                    message: 'Invalid booking data',

                    errors: validationResult.error.format(),

                });
            }

            const { eventId, userEmail, quantity } = validationResult.data;
            const newBooking = await bookingsService.createBooking(eventId, userEmail, quantity);
            res.status(201).json(newBooking);

        } catch (error: unknown) {
            console.error('Error creating booking:', error);

            if (error instanceof NotFoundError) {
                return res.status(404).json({ message: error.message });
            }
            if (error instanceof ConflictError) {
                return res.status(409).json({ message: error.message });
            }

            res.status(500).json({ message: 'Internal server error' });
        }
    },

    listBookingsForEvent: async (req: Request, res: Response) => {
        try {

            const eventIdQuery = req.query.eventId;
            if (typeof eventIdQuery !== 'string' || eventIdQuery === '') {
                return res.status(400).json({ message: 'Invalid or missing eventId query parameter' });
            }

            const eventId = parseInt(eventIdQuery, 10);
            if (isNaN(eventId)) {
                return res.status(400).json({ message: 'Invalid eventId format' });
            }

            const bookings = await bookingsService.listBookingsForEvent(eventId);
            res.json(bookings);

        } catch (error) {
            console.error(`Error listing bookings for event ${req.query.eventId}:`, error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },


    listBookings: async (req: Request, res: Response) => { 
        const { eventId: eventIdQuery, userEmail: userEmailQuery } = req.query;

        try {
            if (typeof eventIdQuery === 'string' && eventIdQuery) {
                const eventId = parseInt(eventIdQuery, 10);
                if (isNaN(eventId)) {
                    return res.status(400).json({ message: 'Invalid eventId query parameter format.' });
                }
                const eventBookings = await bookingsService.listBookingsForEvent(eventId);
                res.json(eventBookings);

            } else if (typeof userEmailQuery === 'string' && userEmailQuery) {
                if (!userEmailQuery.includes('@')) {
                    return res.status(400).json({ message: 'Invalid userEmail query parameter format.' });
                }
                const userBookings = await bookingsService.listBookingsForUser(userEmailQuery);
                res.json(userBookings);

            } else {
                return res.status(400).json({ message: 'Missing or invalid query parameter. Provide either eventId or userEmail.' });
            }

        } catch (error) {
            console.error(`Error listing bookings (query: ${JSON.stringify(req.query)}):`, error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    getBookingDetails: async (req: Request, res: Response) => {
        try {
            const idParam = req.params.id;
            if (typeof idParam !== 'string' || idParam === '') {
                return res.status(400).json({ message: 'Booking ID parameter is missing or invalid' });
            }
            const bookingId = parseInt(idParam, 10);
            if (isNaN(bookingId)) {
                return res.status(400).json({ message: 'Invalid Booking ID format' });
            }

            const booking = await bookingsService.getBookingById(bookingId);

            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }

            res.json(booking);
        } catch (error) {
            console.error(`Error fetching booking ${req.params.id}:`, error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

   
});