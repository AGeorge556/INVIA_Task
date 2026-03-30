import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const logsRouter = Router();

logsRouter.get('/', async (_req, res, next) => {
  try {
    const logs = await prisma.stockLog.findMany({
      include: {
        inventory: {
          include: {
            product: true,
            warehouse: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(logs);
  } catch (err) {
    next(err);
  }
});
