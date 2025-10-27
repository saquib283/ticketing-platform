import { Router } from 'express';
import { EventsService } from '../services/events.service';
import { BookingsService } from '../services/bookings.service';
import { AnalyticsService } from '../services/analytics.service';
import { SeedService } from '../services/seed.service';

import { createEventsController } from '../controllers/event.controller';
import { createBookingsController } from '../controllers/booking.controller';
import { createAnalyticsController } from '../controllers/analytics.controller';
import { createSeedController } from '../controllers/seed.controller';

interface ApiRouterDependencies {
    eventsService: EventsService;
    bookingsService: BookingsService;
    analyticsService: AnalyticsService;
    seedService: SeedService;
}

export const createApiRouter = (deps: ApiRouterDependencies): Router => {
    const router = Router();

    const eventsController = createEventsController(deps.eventsService);
    const bookingsController = createBookingsController(deps.bookingsService);
    const analyticsController = createAnalyticsController(deps.analyticsService);
    const seedController = createSeedController(deps.seedService);

    router.get('/events', eventsController.listEvents);
    router.get('/events/:id', eventsController.getEventDetails);
    router.post('/events', eventsController.createEvent);

    router.post('/bookings', bookingsController.createBooking);
    router.get('/event-bookings', bookingsController.listBookingsForEvent);
    router.get('/bookings', bookingsController.listBookings);
    router.get('/bookings/:id', bookingsController.getBookingDetails);

    router.get('/analytics/events/:id', analyticsController.getEventMetrics);
    router.get('/analytics/summary', analyticsController.getSystemSummary);

    router.post('/seed', seedController.runSeed);

    return router;
};