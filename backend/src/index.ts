import express from 'express';
import cors from 'cors';
import { productsRouter } from './routes/products';
import { warehousesRouter } from './routes/warehouses';
import { inventoryRouter } from './routes/inventory';
import { logsRouter } from './routes/logs';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/warehouses', warehousesRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/logs', logsRouter);

app.use(errorHandler);

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
