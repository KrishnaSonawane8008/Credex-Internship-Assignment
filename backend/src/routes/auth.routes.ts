import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { supabase } from '../supabase_client';
import dotenv from 'dotenv';
dotenv.config();

const authRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET!;
const COOKIE_NAME = 'meterline_token';
const TABLE = 'users';
const SAFE_COLUMNS =
  'id, joined_at, username, email, company_name, role, monthly_spend';

export interface AuthRequest extends Request {
  userId?: string;
}

function signToken(userId: string) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '7d' });
}

function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/auth/signup
authRouter.post('/signup', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  const company_name = req.body?.company_name?.trim() || null;
  const role = req.body?.role?.trim() || null;
  const monthly_spend =
    req.body?.monthly_spend === '' || req.body?.monthly_spend == null
      ? null
      : Number(req.body.monthly_spend);

  if (!email || !username || password.length < 8) {
    return res
      .status(400)
      .json({ error: 'username, email, and 8+ char password are required' });
  }

  if (monthly_spend !== null && Number.isNaN(monthly_spend)) {
    return res.status(400).json({ error: 'monthly_spend must be a number' });
  }

  try {
    const { data: existing, error: lookupError } = await supabase
      .from(TABLE)
      .select('id')
      .or(`email.eq.${email},username.eq.${username}`)
      .limit(1);

    if (lookupError) {
      return res.status(500).json({ error: lookupError.message });
    }

    if (existing && existing.length > 0) {
      return res.status(409).json({ error: 'Email or username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { data: user, error: insertError } = await supabase
      .from(TABLE)
      .insert({
        username,
        email,
        password: hashedPassword,
        company_name,
        role,
        monthly_spend,
      })
      .select(SAFE_COLUMNS)
      .single();

    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }

    const token = signToken(user.id);
    setAuthCookie(res, token);

    return res.status(201).json({ user, token });
  } catch(err) {
    console.log("Error while signup: ", err)
    return res.status(500).json({ error: 'Signup failed' });
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req: Request, res: Response) => {
  const identifier = String(req.body?.email ?? req.body?.username ?? '')
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Email/username and password required' });
  }

  try {
    const { data: user, error } = await supabase
      .from(TABLE)
      .select(`id, joined_at, username, email, password, company_name, role, monthly_spend`)
      .or(`email.eq.${identifier},username.eq.${identifier}`)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { password: _omitted, ...safeUser } = user;
    const token = signToken(user.id);
    setAuthCookie(res, token);

    return res.json({ user: safeUser, token });
  } catch {
    return res.status(500).json({ error: 'Login failed' });
  }
});

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : undefined;
  const token = req.cookies?.meterline_token || bearer;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    req.userId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export default authRouter;
