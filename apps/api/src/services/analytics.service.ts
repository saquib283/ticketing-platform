import { db, events, bookings } from '@repo/database';
import { eq, sql, sum, avg, count } from 'drizzle-orm';

type DrizzleClient = typeof db;

export class AnalyticsService {
    constructor(private db: DrizzleClient) { }

    async getEventMetrics(eventId: number) {

        const event = await this.db.query.events.findFirst({
            where: eq(events.id, eventId),
            columns: {
                id: true,
                name: true,
                capacity: true,
                bookedTickets: true,
            },
        });

        if (!event) {
            return null;
        }

        const [agg] = await this.db
            .select({
                totalQuantitySold: sql<number>`sum(${bookings.quantity})`.mapWith(Number),
                totalRevenue: sql<string>`sum(${bookings.pricePaid} * ${bookings.quantity})`,
                averagePrice: sql<string>`avg(${bookings.pricePaid})`,
            })
            .from(bookings)
            .where(eq(bookings.eventId, eventId));

        const totalSold = agg?.totalQuantitySold || 0;

        return {
            eventId: event.id,
            eventName: event.name,
            capacity: event.capacity,
            totalSold: totalSold,
            remainingTickets: event.capacity - totalSold,
            totalRevenue: parseFloat(agg?.totalRevenue || '0.00').toFixed(2),
            averagePrice: parseFloat(agg?.averagePrice || '0.00').toFixed(2),
        };
    }

    async getSystemSummary() {
        const [eventAgg] = await this.db
            .select({
                totalCapacity: sql<number>`sum(${events.capacity})`.mapWith(Number),
                totalBooked: sql<number>`sum(${events.bookedTickets})`.mapWith(Number),
            })
            .from(events);

        const [bookingAgg] = await this.db
            .select({
                totalRevenue: sql<string>`sum(${bookings.pricePaid} * ${bookings.quantity})`,
                totalBookingsCount: sql<number>`count(${bookings.id})`.mapWith(Number),
                totalTicketsSold: sql<number>`sum(${bookings.quantity})`.mapWith(Number),
            })
            .from(bookings);

        const totalEventsCount = (await this.db.select({ value: count() }).from(events))[0]?.value || 0;
        const totalCapacity = eventAgg?.totalCapacity || 0;
        const totalSoldFromBookings = bookingAgg?.totalTicketsSold || 0;

        return {
            totalEvents: totalEventsCount,
            totalCapacity: totalCapacity,
            totalTicketsSold: totalSoldFromBookings,
            totalTicketsRemaining: totalCapacity - totalSoldFromBookings,
            totalRevenue: parseFloat(bookingAgg?.totalRevenue || '0.00').toFixed(2),
            totalBookings: bookingAgg?.totalBookingsCount || 0,
        };
    }
}