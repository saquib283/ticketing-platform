import { Request, Response } from 'express';
import { EventsService } from '../services/events.service';
import { z } from 'zod';

const createEventSchema = z.object({
    name: z.string().min(3),
    date: z.string().datetime({ message: "Invalid datetime string. Must be in ISO 8601 format" }),
    venue: z.string().min(3),
    description: z.string().optional(),
    capacity: z.number().int().positive(),
    basePrice: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format (e.g., 100.00)"),
    floorPrice: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format (e.g., 50.00)"),
    ceilingPrice: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format (e.g., 200.00)"),

    pricingRules: z.record(z.string(), z.any()).optional().nullable(),
});

export const createEventsController = (eventsService: EventsService) => ({

    listEvents: async (req: Request, res: Response) => {
        try {
            const events = await eventsService.listEvents();
            res.json(events);
        } catch (error) {
            console.error('Error listing events:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    getEventDetails: async (req: Request, res: Response) => {
        try {

            const idParam = req.params.id;
            if (typeof idParam !== 'string' || idParam === '') {
                return res.status(400).json({ message: 'Event ID parameter is missing or invalid' });
            }

            const eventId = parseInt(idParam, 10);

            if (isNaN(eventId)) {
                return res.status(400).json({ message: 'Invalid event ID format' });
            }

            const event = await eventsService.getEventDetails(eventId);

            if (!event) {
                return res.status(404).json({ message: 'Event not found' });
            }

            res.json(event);
        } catch (error) {
            console.error(`Error fetching event ${req.params.id}:`, error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    createEvent: async (req: Request, res: Response) => {
        try {

            const validationResult = createEventSchema.safeParse(req.body);
            if (!validationResult.success) {
                return res.status(400).json({
                    message: 'Invalid event data',

                    errors: validationResult.error.format(),
                });
            }

            const validatedData = validationResult.data;

            const eventDataForService = {
                ...validatedData,
                date: new Date(validatedData.date),

                description: validatedData.description ?? null,
                pricingRules: validatedData.pricingRules ?? null,
            };

            const newEvent = await eventsService.createEvent(eventDataForService);
            res.status(201).json(newEvent);
        } catch (error) {
            console.error('Error creating event:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
});