import { PricingService } from './pricing.service';
import { db, events, bookings, schema } from '@repo/database';

import { NodePgDatabase } from 'drizzle-orm/node-postgres';

type MockDrizzleClient = {
    select: jest.Mock;
};

const mockWhereFn = jest.fn().mockResolvedValue([{ value: 0 }]);
const mockFromFn = jest.fn(() => ({ where: mockWhereFn }));
const mockSelectFn = jest.fn(() => ({ from: mockFromFn }));

const mockEventBase = {
    id: 1, name: 'Test Event', date: new Date(), venue: 'Test Venue',
    description: 'Test Desc', capacity: 100, bookedTickets: 0,
    basePrice: '100.00', currentPrice: '100.00', floorPrice: '50.00',
    ceilingPrice: '200.00', pricingRules: null,
};

describe('PricingService Unit Tests', () => {
    let pricingService: PricingService;
    let mockDb: { select: jest.Mock };

    beforeEach(() => {

        mockSelectFn.mockClear();
        mockFromFn.mockClear();
        mockWhereFn.mockClear();
        mockWhereFn.mockResolvedValue([{ value: 0 }]);

        mockDb = {
            select: mockSelectFn,
        };

        process.env.PRICE_RULE_TIME_WEIGHT = '1.0';
        process.env.PRICE_RULE_DEMAND_WEIGHT = '1.0';
        process.env.PRICE_RULE_INVENTORY_WEIGHT = '1.0';

        pricingService = new PricingService(mockDb as any);
    });

    afterEach(() => {

        delete process.env.PRICE_RULE_TIME_WEIGHT;
        delete process.env.PRICE_RULE_DEMAND_WEIGHT;
        delete process.env.PRICE_RULE_INVENTORY_WEIGHT;
    });

    test('Time Rule: Applies +50% within 24 hours', async () => {
        const nearFuture = new Date(Date.now() + 23 * 3600 * 1000);
        const event = { ...mockEventBase, date: nearFuture };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(150.00);
        expect(priceInfo.breakdown.time.adjustment).toBe(0.50);
    });
    test('Time Rule: Applies +20% within 7 days (> 24h)', async () => {
        const nextWeek = new Date(Date.now() + 6 * 24 * 3600 * 1000);
        const event = { ...mockEventBase, date: nextWeek };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(120.00);
        expect(priceInfo.breakdown.time.adjustment).toBe(0.20);
    });
    test('Time Rule: Applies 0% far in the future', async () => {
        const farFuture = new Date(Date.now() + 35 * 24 * 3600 * 1000);
        const event = { ...mockEventBase, date: farFuture };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(100.00);
        expect(priceInfo.breakdown.time.adjustment).toBe(0);
    });

    test('Demand Rule: Applies +15% if > 10 bookings/hour', async () => {
        const event = { ...mockEventBase };

        mockWhereFn.mockResolvedValueOnce([{ value: 11 }]);

        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(115.00);
        expect(priceInfo.breakdown.demand.adjustment).toBe(0.15);

        expect(mockSelectFn).toHaveBeenCalledTimes(1);
        expect(mockFromFn).toHaveBeenCalledTimes(1);
        expect(mockWhereFn).toHaveBeenCalledTimes(1);
    });

    test('Demand Rule: Applies 0% if <= 10 bookings/hour', async () => {
        const event = { ...mockEventBase };

        mockWhereFn.mockResolvedValueOnce([{ value: 10 }]);

        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(100.00);
        expect(priceInfo.breakdown.demand.adjustment).toBe(0);
        expect(mockWhereFn).toHaveBeenCalledTimes(1);
    });

    test('Inventory Rule: Applies +25% if < 20% remaining', async () => {
        const event = { ...mockEventBase, capacity: 100, bookedTickets: 81 };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(125.00);
        expect(priceInfo.breakdown.inventory.adjustment).toBe(0.25);
    });
    test('Inventory Rule: Applies 0% if >= 20% remaining', async () => {
        const event = { ...mockEventBase, capacity: 100, bookedTickets: 80 };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(100.00);
        expect(priceInfo.breakdown.inventory.adjustment).toBe(0);
    });
    test('Inventory Rule: Handles zero capacity', async () => {
        const event = { ...mockEventBase, capacity: 0 };
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(100.00);
        expect(priceInfo.breakdown.inventory.adjustment).toBe(0);
    });

    test('Combined: Applies all rules with default weights', async () => {
        const tomorrow = new Date(Date.now() + 23 * 3600 * 1000);
        const event = { ...mockEventBase, date: tomorrow, capacity: 100, bookedTickets: 85 };
        mockWhereFn.mockResolvedValueOnce([{ value: 12 }]);
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(190.00);
    });
    test('Combined: Applies different weights', async () => {
        process.env.PRICE_RULE_TIME_WEIGHT = '0.5';
        process.env.PRICE_RULE_DEMAND_WEIGHT = '2.0';
        process.env.PRICE_RULE_INVENTORY_WEIGHT = '0.0';
        pricingService = new PricingService(mockDb as any);
        const tomorrow = new Date(Date.now() + 23 * 3600 * 1000);
        const event = { ...mockEventBase, date: tomorrow, capacity: 100, bookedTickets: 85 };
        mockWhereFn.mockResolvedValueOnce([{ value: 12 }]);
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(155.00);
    });
    test('Constraint: Respects floor price', async () => {
        const event = { ...mockEventBase, basePrice: '40.00', floorPrice: '50.00' };

        event.date = new Date(Date.now() + 35 * 24 * 3600 * 1000);
        event.bookedTickets = 10;
        mockWhereFn.mockResolvedValueOnce([{ value: 5 }]);
        const priceInfo = await pricingService.calculatePrice(event);
        expect(priceInfo.finalPrice).toBe(50.00);
    });
    test('Constraint: Respects ceiling price', async () => {
        const tomorrow = new Date(Date.now() + 23 * 3600 * 1000);
        const event = { ...mockEventBase, date: tomorrow, capacity: 100, bookedTickets: 90, ceilingPrice: '150.00' };
        mockWhereFn.mockResolvedValueOnce([{ value: 20 }]);
        const priceInfo = await pricingService.calculatePrice(event);

        expect(priceInfo.finalPrice).toBe(150.00);
    });
});