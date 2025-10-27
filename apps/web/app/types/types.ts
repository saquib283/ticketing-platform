export interface IPriceBreakdownRule {
    adjustment: number;
    weight: number;
    applied: number;
}

export interface IPriceBreakdown {
    basePrice: number;
    finalPrice: number;
    floorPrice: number;
    ceilingPrice: number;
    breakdown: {
        time: IPriceBreakdownRule;
        demand: IPriceBreakdownRule;
        inventory: IPriceBreakdownRule;
        totalAdjustment: number;
        rawPrice: number;
    };
}

export interface IEvent {
    id: number;
    name: string;
    date: Date;
    venue: string;
    description: string | null;
    capacity: number;
    bookedTickets: number;
    basePrice: string;
    currentPrice: string;
    floorPrice: string;
    ceilingPrice: string;
    pricingRules: any | null;
    ticketsRemaining: number;
    priceBreakdown?: IPriceBreakdown | null;
}

export interface IBooking {
    id: number;
    eventId: number;
    userEmail: string;
    quantity: number;
    pricePaid: string;
    createdAt: string;

    event?: {
        id: number;
        name: string;
        date: Date | string;
    };
}