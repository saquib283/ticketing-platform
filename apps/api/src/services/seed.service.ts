import { db, events, bookings, schema } from '@repo/database';
import { NeonHttpDatabase } from 'drizzle-orm/neon-http';

type DrizzleClient = NeonHttpDatabase<typeof schema>;

export class SeedService {

    constructor(private db: DrizzleClient) { }

    async runSeed() {
        console.log('Running database seed from API...');

        await this.db.delete(bookings);
        await this.db.delete(events);
        console.log('Cleared existing data.');

        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const nextWeek = new Date(now);
        nextWeek.setDate(now.getDate() + 7);
        const nextMonth = new Date(now);
        nextMonth.setMonth(now.getMonth() + 2);

        const sampleEvents = [
            {
                name: 'Local Tech Meetup', date: tomorrow, venue: 'Community Center', description: 'A small meetup for local devs.',
                capacity: 50, bookedTickets: 45,
                basePrice: '20.00', currentPrice: '20.00', floorPrice: '15.00', ceilingPrice: '50.00',
            },
            {
                name: 'Summer Music Fest', date: nextWeek, venue: 'The Big Park', description: 'Annual summer music festival.',
                capacity: 5000, bookedTickets: 4000,
                basePrice: '150.00', currentPrice: '150.00', floorPrice: '120.00', ceilingPrice: '300.00',
            },
            {
                name: 'Tech Conference 2026', date: nextMonth, venue: 'Convention Center', description: 'The biggest tech conference of the year.',
                capacity: 1000, bookedTickets: 100,
                basePrice: '499.00', currentPrice: '499.00', floorPrice: '450.00', ceilingPrice: '750.00',
            },
            {
                name: 'Art Workshop', date: new Date(new Date().setDate(new Date().getDate() + 14)), venue: 'Studio Gallery', description: 'Learn painting techniques.',
                capacity: 20, bookedTickets: 5,
                basePrice: '75.00', currentPrice: '75.00', floorPrice: '60.00', ceilingPrice: '120.00',
            },
        ];

        console.log('Inserting sample events...');
        const insertedEvents = await this.db
            .insert(events)
            .values(sampleEvents)
            .returning();
        console.log(`Inserted ${insertedEvents.length} events.`);

        if (!insertedEvents || insertedEvents.length === 0) {
            throw new Error('Failed to insert sample events. Cannot create bookings.');
        }

        console.log('Inserting sample bookings for event 1 (Tech Meetup)...');
        const sampleBookings = [];
        const firstEventId = insertedEvents[0]!.id;

        const bookingTime = new Date();
        for (let i = 0; i < 11; i++) {
            sampleBookings.push({
                eventId: firstEventId,
                userEmail: `user${i}@test.com`,
                quantity: 1,
                pricePaid: '20.00',
                createdAt: bookingTime,
            });
        }

        await this.db.insert(bookings).values(sampleBookings);
        console.log(`Inserted ${sampleBookings.length} sample bookings.`);

        console.log('Database seeding complete!');
        return {
            message: 'Database seeding complete!',
            eventsCreated: insertedEvents.length,
            bookingsCreated: sampleBookings.length,
        };
    }
}