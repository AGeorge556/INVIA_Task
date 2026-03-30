import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const warehousesRouter = Router();

warehousesRouter.get('/', async (_req, res, next) => {
  try {
    const warehouses = await prisma.warehouse.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(warehouses);
  } catch (err) {
    next(err);
  }
});

warehousesRouter.post('/', async (req, res, next) => {
  try {
    const { name, location } = req.body as { name?: string; location?: string };
    if (!name?.trim()) {
      res.status(400).json({ error: 'name is required.' });
      return;
    }
    const warehouse = await prisma.warehouse.create({
      data: { name: name.trim(), location: location?.trim() || null },
    });
    res.status(201).json(warehouse);
  } catch (err) {
    next(err);
  }
});
