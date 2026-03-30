import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const productsRouter = Router();

productsRouter.get('/', async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        inventory: {
          include: { warehouse: true },
          orderBy: { warehouseId: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

productsRouter.post('/', async (req, res, next) => {
  try {
    const { name, sku } = req.body as { name?: string; sku?: string };
    if (!name?.trim() || !sku?.trim()) {
      res.status(400).json({ error: 'name and sku are required.' });
      return;
    }
    const product = await prisma.product.create({ data: { name: name.trim(), sku: sku.trim() } });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});
