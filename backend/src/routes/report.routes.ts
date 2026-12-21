import { Router, Response } from 'express';
import { AuthRequest, requireAuth } from './auth.routes';
import { supabase } from '../supabase_client';

const reportsRouter = Router();
const TABLE = 'reports';
const SAFE_COLUMNS =
  'id, user_id, task_type, current_monthly_spend_usd, optimized_monthly_cost_usd, committed_monthly_cost_usd, report_data, is_public, created_at, updated_at';

function isValidReportPayload(body: any): boolean {
  const report = body?.report;
  return (
    report &&
    typeof report === 'object' &&
    report.normalizedInput &&
    typeof report.normalizedInput === 'object' &&
    Array.isArray(report.topThreeCombinations) &&
    report.topThreeCombinations.length > 0
  );
}

// POST /api/reports — save a report for the authenticated Bearer user
reportsRouter.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const report = req.body?.report;
  const taskType = String(req.body?.taskType ?? 'chat');
  const isPublic = Boolean(req.body?.isPublic ?? false);

  if (!isValidReportPayload(req.body)) {
    return res.status(400).json({
      error:
        'Invalid report payload: requires normalizedInput and non-empty topThreeCombinations',
    });
  }

  const primaryCombo = report.topThreeCombinations[0];
  const currentMonthlySpendUsd =
    report.normalizedInput.currentMonthlySpendUsd ?? null;
  const optimizedMonthlyCostUsd = Number(
    primaryCombo?.combinedMonthlyCostUsd ?? 0
  );
  const committedMonthlyCostUsd = Number(
    primaryCombo?.meterlineCommittedMonthlyCostUsd ?? 0
  );

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .insert({
        user_id: userId,
        task_type: taskType,
        current_monthly_spend_usd: currentMonthlySpendUsd,
        optimized_monthly_cost_usd: optimizedMonthlyCostUsd,
        committed_monthly_cost_usd: committedMonthlyCostUsd,
        report_data: report,
        is_public: isPublic,
      })
      .select(SAFE_COLUMNS)
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({
      id: data.id,
      taskType: data.task_type,
      report: data.report_data,
      isPublic: data.is_public,
      createdAt: data.created_at,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to save report' });
  }
});

// GET /api/reports — list reports owned by the authenticated user
reportsRouter.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(
        'id, task_type, current_monthly_spend_usd, optimized_monthly_cost_usd, committed_monthly_cost_usd, is_public, created_at'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.json({ reports: data ?? [] });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// GET /api/reports/:id — fetch a single report owned by the authenticated user
reportsRouter.get('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const { id } = req.params;

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select(SAFE_COLUMNS)
      .eq('id', id)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Report not found' });
    }

    return res.json({
      id: data.id,
      taskType: data.task_type,
      report: data.report_data,
      isPublic: data.is_public,
      createdAt: data.created_at,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to load report' });
  }
});

// DELETE /api/reports/:id — delete a report owned by the authenticated user
reportsRouter.delete('/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const { id } = req.params;

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      return res.status(404).json({ error: 'Report not found' });
    }

    return res.json({ deleted: true, id: data.id });
  } catch {
    return res.status(500).json({ error: 'Failed to delete report' });
  }
});

export default reportsRouter;
