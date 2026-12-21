import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import CostOptimizerRouter from './routes/costOptimizer.routes';
import authRouter from './routes/auth.routes';
import reportsRouter from './routes/report.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT;

const allowedOrigins = [
  process.env.FRONTEND_URL
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/cost_optimizer", CostOptimizerRouter);
app.use("/api/auth", authRouter);
app.use("/api/reports", reportsRouter);

// Test route
app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Backend is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
