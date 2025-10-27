import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { NotFoundError } from '../errors';

export const createAnalyticsController = (analyticsService: AnalyticsService) => ({

    getEventMetrics: async (req: Request, res: Response) => {
        try {

            const idParam = req.params.id;
            if (typeof idParam !== 'string' || idParam === '') {
                return res.status(400).json({ message: 'Event ID parameter is missing or invalid' });
            }

            const eventId = parseInt(idParam, 10);

            if (isNaN(eventId)) {

                return res.status(400).json({ message: 'Invalid event ID format' });
            }

            const metrics = await analyticsService.getEventMetrics(eventId);

            if (!metrics) {
                return res.status(404).json({ message: 'Event not found' });
            }

            res.json(metrics);
        } catch (error) {
            console.error(`Error getting metrics for event ${req.params.id}:`, error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    getSystemSummary: async (req: Request, res: Response) => {
        try {
            const summary = await analyticsService.getSystemSummary();
            res.json(summary);
        } catch (error) {
            console.error('Error getting system summary:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },
});