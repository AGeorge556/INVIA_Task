import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const inventoryRouter = Router();

function parsePositiveInt(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// POST /api/inventory/add
inventoryRouter.post('/add', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body.productId);
    const warehouseId = parsePositiveInt(req.body.warehouseId);
    const quantity = parsePositiveInt(req.body.quantity);

    if (!productId || !warehouseId || !quantity) {
      res.status(400).json({ error: 'productId, warehouseId, and a positive quantity are required.' });
      return;
    }

    const inventory = await prisma.$transaction(async (tx) => {
      const entry = await tx.inventory.upsert({
        where: { productId_warehouseId: { productId, warehouseId } },
        create: { productId, warehouseId, quantity },
        update: { quantity: { increment: quantity } },
      });

      await tx.stockLog.create({
        data: { inventoryId: entry.id, operation: 'add', quantity },
      });

      return entry;
    });

    res.json(inventory);
  } catch (err) {
    next(err);
  }
});

// POST /api/inventory/remove
inventoryRouter.post('/remove', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body.productId);
    const warehouseId = parsePositiveInt(req.body.warehouseId);
    const quantity = parsePositiveInt(req.body.quantity);

    if (!productId || !warehouseId || !quantity) {
      res.status(400).json({ error: 'productId, warehouseId, and a positive quantity are required.' });
      return;
    }

    const inventory = await prisma.$transaction(async (tx) => {
      const entry = await tx.inventory.findUnique({
        where: { productId_warehouseId: { productId, warehouseId } },
      });

      if (!entry || entry.quantity < quantity) {
        throw new Error(
          `Insufficient stock. Available: ${entry?.quantity ?? 0}.`,
        );
      }

      const updated = await tx.inventory.update({
        where: { productId_warehouseId: { productId, warehouseId } },
        data: { quantity: { decrement: quantity } },
      });

      await tx.stockLog.create({
        data: { inventoryId: entry.id, operation: 'remove', quantity },
      });

      return updated;
    });

    res.json(inventory);
  } catch (err) {
    next(err);
  }
});

// POST /api/inventory/transfer
inventoryRouter.post('/transfer', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body.productId);
    const fromWarehouseId = parsePositiveInt(req.body.fromWarehouseId);
    const toWarehouseId = parsePositiveInt(req.body.toWarehouseId);
    const quantity = parsePositiveInt(req.body.quantity);

    if (!productId || !fromWarehouseId || !toWarehouseId || !quantity) {
      res.status(400).json({
        error: 'productId, fromWarehouseId, toWarehouseId, and a positive quantity are required.',
      });
      return;
    }

    if (fromWarehouseId === toWarehouseId) {
      res.status(400).json({ error: 'Source and destination warehouses must differ.' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const source = await tx.inventory.findUnique({
        where: { productId_warehouseId: { productId, warehouseId: fromWarehouseId } },
      });

      if (!source || source.quantity < quantity) {
        throw new Error(
          `Insufficient stock in source warehouse. Available: ${source?.quantity ?? 0}.`,
        );
      }

      const updatedSource = await tx.inventory.update({
        where: { productId_warehouseId: { productId, warehouseId: fromWarehouseId } },
        data: { quantity: { decrement: quantity } },
      });

      const updatedDest = await tx.inventory.upsert({
        where: { productId_warehouseId: { productId, warehouseId: toWarehouseId } },
        create: { productId, warehouseId: toWarehouseId, quantity },
        update: { quantity: { increment: quantity } },
      });

      await tx.stockLog.create({
        data: {
          inventoryId: source.id,
          operation: 'transfer_out',
          quantity,
          note: `To warehouse #${toWarehouseId}`,
        },
      });

      await tx.stockLog.create({
        data: {
          inventoryId: updatedDest.id,
          operation: 'transfer_in',
          quantity,
          note: `From warehouse #${fromWarehouseId}`,
        },
      });

      return { source: updatedSource, destination: updatedDest };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});
