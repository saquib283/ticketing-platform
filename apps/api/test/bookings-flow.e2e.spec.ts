import request from 'supertest';
import { app } from '../src/index';
import { db, events, bookings, schema } from '@repo/database';
import { eq } from 'drizzle-orm';
import { Pool } from 'pg';
import { PricingService } from '../src/services/pricing.service';

import { IEvent } from '../../web/app/types/types';

const cleanupPool = new Pool({ connectionString: process.env.DATABASE_URL });
const pricingService = new PricingService(db);

describe('Bookings API - Single Booking Flow (e2e)', () => {

    let testEvent: IEvent | null = null;
    let initialEventState: IEvent | null = null;

    beforeAll(async () => {

        await cleanupPool.query('DELETE FROM bookings;');
        await cleanupPool.query('DELETE FROM events;');
        const futureDate = new Date(Date.now() + 10 * 24 * 3600 * 1000);
        const [eventData] = await db.insert(events).values({
            name: 'Booking Flow Test Event', date: futureDate, venue: 'Flow Test Hall',
            capacity: 100, bookedTickets: 10, basePrice: '100.00',
            currentPrice: '100.00', floorPrice: '80.00', ceilingPrice: '150.00',
        }).returning({ id: events.id });

        if (!eventData?.id) {
            throw new Error("Failed to insert event for booking flow test.");
        }

        const eventFromDb = await db.query.events.findFirst({ where: eq(events.id, eventData.id) });

        if (!eventFromDb) {
            throw new Error("Failed to fetch the created event for booking flow test.");
        }

        const remaining = eventFromDb.capacity - eventFromDb.bookedTickets;

        initialEventState = {
            ...eventFromDb,
            ticketsRemaining: remaining,

            date: new Date(eventFromDb.date),

            priceBreakdown: undefined,
        };

        testEvent = initialEventState;
        console.log(`--- E2E Flow: Test event created ID: ${testEvent.id} ---`);
    });

    afterAll(async () => { await cleanupPool.end(); });

    it('should successfully book tickets, store correct price, and update inventory', async () => {
        if (!testEvent || !initialEventState) throw new Error("Test setup failed.");

        const quantityToBook = 2;
        const userEmail = 'flow-test-user@example.com';

        const expectedPriceInfo = await pricingService.calculatePrice(initialEventState);
        const expectedPricePaidPerTicket = expectedPriceInfo.finalPrice;
        console.log(`--- E2E Flow: Expecting price per ticket: ${expectedPricePaidPerTicket} ---`);

        const response = await request(app)
            .post('/api/bookings')
            .send({ eventId: testEvent.id, userEmail, quantity: quantityToBook });

        expect(response.status).toBe(201);
        expect(response.body.id).toBeDefined();
        expect(response.body.eventId).toBe(testEvent.id);
        expect(response.body.userEmail).toBe(userEmail);
        expect(response.body.quantity).toBe(quantityToBook);
        expect(parseFloat(response.body.pricePaid)).toBeCloseTo(expectedPricePaidPerTicket);

        const bookingId = response.body.id;

        const updatedEventState = await db.query.events.findFirst({ where: eq(events.id, testEvent.id) });
        expect(updatedEventState?.bookedTickets).toBe(initialEventState.bookedTickets + quantityToBook);

        const createdBooking = await db.query.bookings.findFirst({ where: eq(bookings.id, bookingId) });
        expect(createdBooking).toBeDefined();
        expect(createdBooking?.eventId).toBe(testEvent.id);
        expect(createdBooking?.userEmail).toBe(userEmail);
        expect(createdBooking?.quantity).toBe(quantityToBook);
        expect(parseFloat(createdBooking!.pricePaid)).toBeCloseTo(expectedPricePaidPerTicket);

        console.log(`--- E2E Flow: Booking ${bookingId} successful and verified ---`);

    }, 15000);
});