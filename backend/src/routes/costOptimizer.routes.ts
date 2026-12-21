import { supabase } from "../supabase_client";
import { Router, Request, Response } from 'express';
import { CostOptimizerEngine } from '../CostEngine/costOptimizerEngine';

const CostOptimizerRouter = Router();
const optimizerEngine = new CostOptimizerEngine(supabase);
CostOptimizerRouter.post('/calculate', async (req: Request, res: Response) => {
  try {
    const result = await optimizerEngine.optimize(req.body);
    console.log(result)
    return res.status(200).json(result);
  } catch (err) {
    console.error('Cost calculation failed:', err);
    return res.status(500).json({ error: 'Failed to calculate optimized costs' });
  }
});

export default CostOptimizerRouter;