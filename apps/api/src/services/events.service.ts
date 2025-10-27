import { db, events, bookings } from '@repo/database';
import { PricingService } from './pricing.service';
import { eq } from 'drizzle-orm';

type DrizzleClient = typeof db;

type NewEvent = typeof events.$inferInsert;

export class EventsService {
    constructor(
        private db: DrizzleClient,
        private pricingService: PricingService,
    ) { }

    async listEvents() {
        const allEvents = await this.db.query.events.findMany();

        const pricedEvents = await Promise.all(
            allEvents.map(async (event) => {
                const { finalPrice } = await this.pricingService.calculatePrice(event);
                return {
                    ...event,

                    currentPrice: finalPrice.toString(),
                    ticketsRemaining: event.capacity - event.bookedTickets,
                };
            }),
        );

        return pricedEvents;
    }

    async getEventDetails(eventId: number) {
        const event = await this.db.query.events.findFirst({
            where: eq(events.id, eventId),
        });

        if (!event) {
            return null;
        }

        const priceInfo = await this.pricingService.calculatePrice(event);

        return {
            ...event,
            currentPrice: priceInfo.finalPrice.toString(),
            ticketsRemaining: event.capacity - event.bookedTickets,
            priceBreakdown: priceInfo,
        };
    }

    async createEvent(eventData: Omit<NewEvent, 'id' | 'bookedTickets' | 'currentPrice'> & { date: Date }) {

        const [newEvent] = await this.db
            .insert(events)
            .values({
                ...eventData,
                currentPrice: eventData.basePrice,
                bookedTickets: 0,

                pricingRules: eventData.pricingRules || null,
            })
            .returning();

        return newEvent;
    }
}