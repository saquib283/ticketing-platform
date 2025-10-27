import { db, events, bookings } from '@repo/database';
import { PricingService } from './pricing.service';
import { sql, eq } from 'drizzle-orm';
import { ConflictError, NotFoundError } from '../errors';

type DrizzleClient = typeof db;

export class BookingsService {
    constructor(
        private db: DrizzleClient,
        private pricingService: PricingService,
    ) { }

    async createBooking(
        eventId: number,
        userEmail: string,
        quantity: number,
    ) {

        return this.db.transaction(async (tx) => {

            const event = await tx.query.events.findFirst({
                where: eq(events.id, eventId),
            });

            if (!event) {
                throw new NotFoundError('Event not found');
            }

            const { finalPrice } = await this.pricingService.calculatePrice(event);

            const [lockedEvent] = await tx
                .select()
                .from(events)
                .where(eq(events.id, eventId))
                .for('update');

            if (!lockedEvent) {
                throw new NotFoundError('Event not found (race condition during lock)');
            }

            const availableTickets = lockedEvent.capacity - lockedEvent.bookedTickets;
            if (quantity <= 0) {
                throw new ConflictError('Quantity must be positive.');
            }
            if (quantity > availableTickets) {

                throw new ConflictError(
                    `Not enough tickets. Only ${availableTickets} remaining.`,
                );
            }

            const newBookedCount = lockedEvent.bookedTickets + quantity;
            await tx
                .update(events)
                .set({ bookedTickets: newBookedCount })
                .where(eq(events.id, eventId));

            const [newBooking] = await tx
                .insert(bookings)
                .values({
                    eventId,
                    userEmail,
                    quantity,
                    pricePaid: finalPrice.toString(),
                })
                .returning();

            return newBooking;
        });
    }

    async listBookingsForEvent(eventId: number) {
        return this.db.query.bookings.findMany({
            where: eq(bookings.eventId, eventId),
            orderBy: (bookings, { desc }) => [desc(bookings.createdAt)],
        });
    }

    async listBookingsForUser(email: string) {
        return this.db.query.bookings.findMany({
            where: eq(bookings.userEmail, email),
            orderBy: (bookingsTable, { desc }) => [desc(bookingsTable.createdAt)],
            with: {
                event: {
                    columns: {
                        id: true, 
                        name: true,
                        date: true,
                    },
                },
            },
        });
    }

    async getBookingById(bookingId: number) {
        return this.db.query.bookings.findFirst({
            where: eq(bookings.id, bookingId),
            with: {
                event: {
                    columns: {
                        id: true,
                        name: true,
                        date: true,
                        venue: true, 
                    },
                },
            },
        });
    }
}