import {
    pgTable,
    serial,
    varchar,
    text,
    integer,
    timestamp,
    jsonb,
    decimal,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const events = pgTable('events', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }).notNull(),
    date: timestamp('date').notNull(),
    venue: varchar('venue', { length: 256 }).notNull(),
    description: text('description'),
    capacity: integer('capacity').notNull(),
    bookedTickets: integer('booked_tickets').default(0).notNull(),
    basePrice: decimal('base_price', { precision: 10, scale: 2 }).notNull(),
    currentPrice: decimal('current_price', { precision: 10, scale: 2 }).notNull(),
    floorPrice: decimal('floor_price', { precision: 10, scale: 2 }).notNull(),
    ceilingPrice: decimal('ceiling_price', { precision: 10, scale: 2 }).notNull(),
    pricingRules: jsonb('pricing_rules'),
});


export const bookings = pgTable('bookings', {
    id: serial('id').primaryKey(),
    eventId: integer('event_id')
        .notNull()
        .references(() => events.id, { onDelete: 'cascade' }), 
    userEmail: varchar('user_email', { length: 256 }).notNull(),
    quantity: integer('quantity').notNull(),
    pricePaid: decimal('price_paid', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eventsRelations = relations(events, ({ many }) => ({
    bookings: many(bookings), 
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
    event: one(events, {
        fields: [bookings.eventId],
        references: [events.id],
    }),
}));
