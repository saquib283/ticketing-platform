import { db, events, bookings } from '@repo/database';
import { sql, and, gte, eq, count } from 'drizzle-orm';

type Event = typeof events.$inferSelect;

type DrizzleClient = typeof db;

export class PricingService {
    private readonly timeWeight: number;
    private readonly demandWeight: number;
    private readonly inventoryWeight: number;

    constructor(private db: DrizzleClient) {

        this.timeWeight = parseFloat(process.env.PRICE_RULE_TIME_WEIGHT || '1.0');
        this.demandWeight = parseFloat(process.env.PRICE_RULE_DEMAND_WEIGHT || '1.0');
        this.inventoryWeight = parseFloat(process.env.PRICE_RULE_INVENTORY_WEIGHT || '1.0');
    }

    private calculateTimeAdjustment(event: Event): number {
        const hoursUntil = (new Date(event.date).getTime() - Date.now()) / (1000 * 60 * 60);

        if (hoursUntil <= 24) return 0.50;

        if (hoursUntil <= 168) return 0.20;

        return 0;
    }

    private async calculateDemandAdjustment(eventId: number): Promise<number> {
        const oneHourAgo = new Date(Date.now() - 1000 * 60 * 60);

        const [result] = await this.db
            .select({ value: count() })
            .from(bookings)
            .where(
                and(
                    eq(bookings.eventId, eventId),
                    gte(bookings.createdAt, oneHourAgo),
                ),
            );

        const bookingCount = result?.value ?? 0;
        return bookingCount > 10 ? 0.15 : 0;
    }

    private calculateInventoryAdjustment(event: Event): number {

        if (event.capacity <= 0) {
            return 0;
        }
        const remainingPct = (event.capacity - event.bookedTickets) / event.capacity;

        return remainingPct < 0.20 ? 0.25 : 0;
    }

    async calculatePrice(event: Event) {

        const [timeAdj, demandAdj, inventoryAdj] = await Promise.all([
            this.calculateTimeAdjustment(event),
            this.calculateDemandAdjustment(event.id),
            this.calculateInventoryAdjustment(event),
        ]);

        const weightedTimeAdj = timeAdj * this.timeWeight;
        const weightedDemandAdj = demandAdj * this.demandWeight;
        const weightedInventoryAdj = inventoryAdj * this.inventoryWeight;

        const totalAdjustment = weightedTimeAdj + weightedDemandAdj + weightedInventoryAdj;

        const basePrice = parseFloat(event.basePrice);
        const rawPrice = basePrice * (1 + totalAdjustment);

        const finalPrice = Math.max(
            parseFloat(event.floorPrice),
            Math.min(parseFloat(event.ceilingPrice), rawPrice),
        );

        return {
            basePrice: basePrice,
            finalPrice: parseFloat(finalPrice.toFixed(2)),
            floorPrice: parseFloat(event.floorPrice),
            ceilingPrice: parseFloat(event.ceilingPrice),

            breakdown: {
                time: {
                    adjustment: timeAdj,
                    weight: this.timeWeight,
                    applied: weightedTimeAdj,
                },
                demand: {
                    adjustment: demandAdj,
                    weight: this.demandWeight,
                    applied: weightedDemandAdj,
                },
                inventory: {
                    adjustment: inventoryAdj,
                    weight: this.inventoryWeight,
                    applied: weightedInventoryAdj,
                },
                totalAdjustment: totalAdjustment,
                rawPrice: rawPrice,
            },
        };
    }
}