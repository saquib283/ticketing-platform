import request from 'supertest';
import { app } from '../src/index';
import { db, events, bookings, schema } from '@repo/database';
import { eq, sql } from 'drizzle-orm';
import { Pool } from 'pg';

const cleanupPool = new Pool({ connectionString: process.env.DATABASE_URL });

describe('Bookings API - Concurrency Control (e2e)', () => {
    let eventIdOneTicket: number;

    beforeAll(async () => {
        console.log('--- E2E Concurrency: Cleaning and Creating Test Event ---');
        try {

            await cleanupPool.query('DELETE FROM bookings;');
            await cleanupPool.query('DELETE FROM events;');
        } catch (error) {

            console.warn("Cleanup warning (tables might not exist yet):", error);
        }

        const [event] = await db.insert(events).values({
            name: 'Concurrency Test Event',
            date: new Date(Date.now() + 2 * 24 * 3600 * 1000),
            venue: 'Test Arena',
            capacity: 10,
            bookedTickets: 9,
            basePrice: '50.00',
            currentPrice: '50.00',
            floorPrice: '40.00',
            ceilingPrice: '100.00',
        }).returning({ id: events.id });

        if (!event?.id) {
            throw new Error("Failed concurrency test setup: Could not create test event.");
        }
        eventIdOneTicket = event.id;
        console.log(`--- E2E Concurrency: Test event created ID: ${eventIdOneTicket}, 1 ticket left ---`);
    });

    afterAll(async () => {
        await cleanupPool.end();
        console.log('--- E2E Concurrency: Test database cleanup connection closed ---');

    });

    it('should prevent overbooking the last ticket with simultaneous requests', async () => {
        const bookingPayload = {
            eventId: eventIdOneTicket,
            quantity: 1
        };

        const request1 = request(app)
            .post('/api/bookings')
            .send({ ...bookingPayload, userEmail: 'concurrent1@test.com' });

        const request2 = request(app)
            .post('/api/bookings')
            .send({ ...bookingPayload, userEmail: 'concurrent2@test.com' });

        console.log(`--- E2E Concurrency: Sending simultaneous requests for event ID: ${eventIdOneTicket} ---`);
        const results = await Promise.allSettled([request1, request2]);
        console.log(`--- E2E Concurrency: Simultaneous requests completed ---`);

        let successCount = 0;
        let conflictCount = 0;
        let otherErrorCount = 0;

        results.forEach((result, index) => {
            const reqNum = index + 1;
            console.log(`--- E2E Concurrency: Analyzing Request ${reqNum} Result ---`);
            if (result.status === 'fulfilled') {
                const res = result.value;
                console.log(`--- E2E Concurrency: Request ${reqNum} response status: ${res.status}`);
                console.log(`--- E2E Concurrency: Request ${reqNum} response body: ${JSON.stringify(res.body)} ---`);
                if (res.status === 201) {
                    successCount++;
                } else if (res.status === 409) {
                    conflictCount++;

                    expect(res.body.message).toMatch(/Not enough tickets available|Only 0 remaining/i);
                } else {

                    otherErrorCount++;
                    console.error(`--- E2E Concurrency: Request ${reqNum} unexpected status: ${res.status} ---`);
                }
            } else {

                otherErrorCount++;
                console.error(`--- E2E Concurrency: Request ${reqNum} promise rejected: ${result.reason} ---`);
            }
        });

        expect(successCount).toBe(1);
        expect(conflictCount).toBe(1);
        expect(otherErrorCount).toBe(0);

        console.log(`--- E2E Concurrency: Verifying final database state for event ID: ${eventIdOneTicket} ---`);

        const finalEventState = await db.query.events.findFirst({ where: eq(events.id, eventIdOneTicket) });

        const finalBookingCountResult = await db.select({ value: sql<number>`count(*)` }).from(bookings).where(eq(bookings.eventId, eventIdOneTicket));
        const finalBookingCount = finalBookingCountResult[0]?.value ?? -1;

        expect(finalEventState).toBeDefined();

        expect(finalEventState?.bookedTickets).toBe(finalEventState?.capacity);

        expect(finalBookingCount).toBe(finalEventState?.capacity);

        console.log(`--- E2E Concurrency: Test complete. Results: ${successCount} success, ${conflictCount} conflict, ${otherErrorCount} other ---`);
        console.log(`--- E2E Concurrency: Final Event State: Booked ${finalEventState?.bookedTickets}/${finalEventState?.capacity}, DB Count: ${finalBookingCount} ---`);

    }, 30000);
});