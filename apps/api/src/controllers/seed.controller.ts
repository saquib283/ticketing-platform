import { Request, Response } from 'express';
import { SeedService } from '../services/seed.service';

export const createSeedController = (seedService: SeedService) => ({

    runSeed: async (req: Request, res: Response) => {

        const apiKey = req.headers['x-admin-api-key'];
        if (apiKey !== process.env.ADMIN_API_KEY) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        try {
            const result = await seedService.runSeed();
            res.status(200).json(result);
        } catch (error) {
            console.error('Error running seed:', error);
            res.status(500).json({ message: 'Internal server error during seeding' });
        }
    },
});