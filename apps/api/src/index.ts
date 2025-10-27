
import * as dotenv from 'dotenv';
dotenv.config(); 

import express, { Express } from 'express'; 
import { db } from '@repo/database'; 
import cors from 'cors';


import { PricingService } from './services/pricing.service';
import { EventsService } from './services/events.service';
import { BookingsService } from './services/bookings.service';
import { AnalyticsService } from './services/analytics.service';
import { SeedService } from './services/seed.service';


import { createApiRouter } from './routes';

// --- Instantiate Services ---
const pricingService = new PricingService(db);
const eventsService = new EventsService(db, pricingService);
const bookingsService = new BookingsService(db, pricingService);
const analyticsService = new AnalyticsService(db);
const seedService = new SeedService(db);

const app: Express = express(); 


app.use(express.json()); 

app.use(cors({
    origin:'*'
}));

const apiRouter = createApiRouter({
    eventsService,
    bookingsService,
    analyticsService,
    seedService,
});
app.use('/api', apiRouter); 

// --- Basic Root Route ---
app.get('/', (req, res) => {
    res.send('Event Ticketing API is running!');
});

// --- Start Server ---
const port = process.env.PORT || 3001;
if (process.env.NODE_ENV !== 'test') { 
    app.listen(port, () => {
        console.log(` API server listening on http://localhost:${port}`);
    });
}

export { app };