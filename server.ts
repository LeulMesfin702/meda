import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfigFile {
  projectId: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  const parsed = JSON.parse(raw) as FirebaseConfigFile;
  if (!parsed.projectId || parsed.projectId === 'remixed-project-id') {
    throw new Error('Firebase projectId is not configured in firebase-applet-config.json');
  }
  return parsed.projectId;
}

const firebaseProjectId = loadFirebaseProjectId();
const adminApp = getApps().length ? getApp() : initializeApp({ projectId: firebaseProjectId });
const adminAuth = getAuth(adminApp);

const TOKEN_SECRET = process.env.PAYMENT_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const PORT = Number(process.env.PORT || 3000);

const VALID_START_HOURS = new Set([6, 8, 10, 12, 14, 16, 18, 20]);
const TWO_HOUR_RATE_BIRR = 4000;
const MONTHLY_PASS_RATE_BIRR = 16000;

const ADDONS_CATALOG: Record<string, { label: string; price: number }> = {
  'match-ball': { label: 'FIFA Pro Match Ball (x2)', price: 250 },
  'training-bibs': { label: '14 Scrimmage Bibs', price: 200 },
  'keeper-kit': { label: 'Keeper Gloves & Cones', price: 300 },
  'match-referee': { label: 'On-Pitch Match Referee', price: 800 },
};

const PROMOS_CATALOG: Record<string, { type: 'percent' | 'flat'; value: number }> = {
  KICKOFF10: { type: 'percent', value: 10 },
  SQUAD500: { type: 'flat', value: 500 },
};

type GatewayType = 'chapa';
type PlanType = 'single_2hr' | 'monthly_pass';
type PaymentOption = 'full' | 'deposit_25';

interface AuthUser {
  uid: string;
  email: string;
  name: string;
}

interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
}

interface AuthoritativeOrder {
  planType: PlanType;
  date: string;
  sessionDates: string[];
  startHour: number;
  addOnLabels: string[];
  squadSize: number;
  promoCode: string;
  paymentOption: PaymentOption;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  dueNowAmount: number;
  paymentStatus: 'paid' | 'deposit_paid';
}

interface PendingTokenPayload {
  txRef: string;
  gateway: GatewayType;
  userId: string;
  order: AuthoritativeOrder;
  exp: number;
}

const consumedRefs = new Set<string>();

function getChapaKey(): string | null {
  const key = process.env.CHAPA_SECRET_KEY?.trim();
  return key || null;
}

function resolveSafeAppOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fallback to request host
    }
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const safeProto = proto === 'https' ? 'https' : 'http';
  return `${safeProto}://${host}`;
}

function signPendingToken(payload: PendingTokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyPendingToken(token: string): PendingTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as PendingTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isValidISODate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function sanitizeChapaName(input: string, fallback: string): string {
  const cleaned = input.replace(/[^a-zA-Z\s-]/g, '').trim();
  return cleaned || fallback;
}

function normalizeEthiopianPhone(rawPhone: string): string | null {
  const compact = rawPhone.replace(/[\s\-()]/g, '');
  if (!compact) return null;
  if (compact.startsWith('+251')) {
    const local = `0${compact.slice(4)}`;
    return /^0[79]\d{8}$/.test(local) ? local : null;
  }
  if (compact.startsWith('251')) {
    const local = `0${compact.slice(3)}`;
    return /^0[79]\d{8}$/.test(local) ? local : null;
  }
  if (/^0[79]\d{8}$/.test(compact)) {
    return compact;
  }
  return null;
}

function formatChapaMessage(message: unknown, fallback: string): string {
  if (typeof message === 'string' && message.trim()) {
    return message.trim();
  }
  if (message && typeof message === 'object') {
    const parts: string[] = [];
    for (const [key, val] of Object.entries(message as Record<string, unknown>)) {
      if (Array.isArray(val)) {
        parts.push(`${key}: ${val.map(String).join(', ')}`);
      } else if (val !== undefined && val !== null) {
        parts.push(`${key}: ${String(val)}`);
      }
    }
    if (parts.length > 0) {
      return parts.join(' | ');
    }
  }
  return fallback;
}

function computeAuthoritativeOrder(body: Record<string, unknown>): AuthoritativeOrder {
  const planType = body.planType;
  if (planType !== 'single_2hr' && planType !== 'monthly_pass') {
    throw new Error('Invalid booking plan type.');
  }

  const date = body.date;
  if (!isValidISODate(date)) {
    throw new Error('Invalid match date.');
  }

  const rawSessionDates = body.sessionDates;
  const expectedDateCount = planType === 'monthly_pass' ? 4 : 1;
  if (
    !Array.isArray(rawSessionDates) ||
    rawSessionDates.length !== expectedDateCount ||
    !rawSessionDates.every(isValidISODate)
  ) {
    throw new Error('Invalid session dates for the selected plan.');
  }

  const startHour = Number(body.startHour);
  if (!Number.isInteger(startHour) || !VALID_START_HOURS.has(startHour)) {
    throw new Error('Invalid 2-hour kick-off slot.');
  }

  const rawAddOnIds = Array.isArray(body.addOnIds) ? body.addOnIds : [];
  const uniqueAddOnIds = Array.from(new Set(rawAddOnIds.filter((x): x is string => typeof x === 'string')));
  const addOnLabels: string[] = [];
  let addOnsTotal = 0;
  for (const id of uniqueAddOnIds) {
    const item = ADDONS_CATALOG[id];
    if (!item) {
      throw new Error(`Unknown add-on: ${id}`);
    }
    addOnLabels.push(item.label);
    addOnsTotal += item.price;
  }

  const squadSize = Math.round(Number(body.squadSize));
  if (!Number.isFinite(squadSize) || squadSize < 2 || squadSize > 24) {
    throw new Error('Squad size must be between 2 and 24 players.');
  }

  const paymentOption: PaymentOption = body.paymentOption === 'deposit_25' ? 'deposit_25' : 'full';

  const rawPromo = typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
  const promoRule = rawPromo ? PROMOS_CATALOG[rawPromo] : undefined;
  const promoCode = promoRule ? rawPromo : '';

  const baseFieldFee = planType === 'monthly_pass' ? MONTHLY_PASS_RATE_BIRR : TWO_HOUR_RATE_BIRR;
  const subtotalAmount = baseFieldFee + addOnsTotal;

  let discountAmount = 0;
  if (promoRule) {
    discountAmount =
      promoRule.type === 'percent'
        ? Number(((subtotalAmount * promoRule.value) / 100).toFixed(2))
        : Math.min(subtotalAmount, promoRule.value);
  }

  const totalAmount = Math.max(100, Number((subtotalAmount - discountAmount).toFixed(2)));
  const dueNowAmount =
    paymentOption === 'deposit_25' ? Number((totalAmount * 0.25).toFixed(2)) : totalAmount;

  return {
    planType,
    date,
    sessionDates: rawSessionDates,
    startHour,
    addOnLabels,
    squadSize,
    promoCode,
    paymentOption,
    subtotalAmount,
    discountAmount,
    totalAmount,
    dueNowAmount,
    paymentStatus: paymentOption === 'deposit_25' ? 'deposit_paid' : 'paid',
  };
}

// Note: Avoid HTTP 403/502/503/504 in /api/* because the container Nginx proxy
// intercepts those codes via `error_page` and replaces JSON with HTML pages.
async function requireFirebaseAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const customHeader = req.headers['x-firebase-auth'];
  const authHeader = req.headers.authorization || '';
  let idToken = '';

  if (typeof customHeader === 'string' && customHeader.trim()) {
    idToken = customHeader.trim();
  } else if (authHeader.startsWith('Bearer ')) {
    idToken = authHeader.slice('Bearer '.length).trim();
  }

  if (!idToken) {
    res.status(401).json({ error: 'Authentication required. Please sign in with Google.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (decoded.email_verified !== true) {
      res.status(401).json({ error: 'A verified email account is required for payments.' });
      return;
    }
    req.authUser = {
      uid: decoded.uid,
      email: decoded.email || 'player@touchline.club',
      name: typeof decoded.name === 'string' && decoded.name.trim() ? decoded.name.trim() : 'Squad Captain',
    };
    next();
  } catch {
    res.status(401).json({ error: 'Your sign-in session expired. Please sign in again.' });
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/payments/status', (_req: Request, res: Response) => {
    res.json({
      chapaConfigured: Boolean(getChapaKey()),
    });
  });

  app.post(
    '/api/payments/initialize',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const body = (req.body || {}) as Record<string, unknown>;
      const gateway = body.gateway ?? 'chapa';

      if (gateway !== 'chapa') {
        res.status(400).json({ error: 'Only Chapa ETB payments are supported.' });
        return;
      }

      let order: AuthoritativeOrder;
      try {
        order = computeAuthoritativeOrder(body);
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid booking request.' });
        return;
      }

      const chapaKey = getChapaKey();
      if (!chapaKey) {
        res.status(422).json({
          code: 'GATEWAY_NOT_CONFIGURED',
          gateway: 'chapa',
          error:
            'Chapa payment gateway is not configured yet. Add CHAPA_SECRET_KEY in AI Studio Secrets to process real ETB / Telebirr / CBE Birr / Card payments.',
        });
        return;
      }

      const origin = resolveSafeAppOrigin(req);
      const txRef = `TLP_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

      const nameParts = user.name.split(/\s+/);
      const firstName = sanitizeChapaName(nameParts[0] || '', 'Squad');
      const lastName = sanitizeChapaName(nameParts.slice(1).join(' ') || '', 'Captain');
      const rawPhone = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : '';
      const normalizedPhone = rawPhone ? normalizeEthiopianPhone(rawPhone) : null;

      if (rawPhone && !normalizedPhone) {
        res.status(400).json({
          error: 'Enter a valid Ethiopian mobile number (09XXXXXXXX, 07XXXXXXXX, or +251...) or leave it blank.',
        });
        return;
      }

      const chapaPayload: Record<string, unknown> = {
        amount: String(order.dueNowAmount),
        currency: 'ETB',
        email: user.email,
        first_name: firstName,
        last_name: lastName,
        tx_ref: txRef,
        return_url: `${origin}/?payment_gateway=chapa&tx_ref=${encodeURIComponent(txRef)}`,
        customization: {
          title: 'Touchline Pitch',
          description:
            order.planType === 'monthly_pass'
              ? 'Monthly Soccer Field Pass 4 weeks'
              : `2-Hour Soccer Match ${order.date}`,
        },
        meta: {
          userId: user.uid,
          expectedAmount: String(order.dueNowAmount),
        },
      };

      if (normalizedPhone) {
        chapaPayload.phone_number = normalizedPhone;
      }

      try {
        const chapaRes = await fetch('https://api.chapa.co/v1/transaction/initialize', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${chapaKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(chapaPayload),
        });

        const chapaText = await chapaRes.text();
        let chapaJson: {
          status?: string;
          message?: unknown;
          data?: { checkout_url?: string };
        } = {};
        try {
          chapaJson = JSON.parse(chapaText);
        } catch {
          res.status(422).json({
            error: 'Chapa returned an unexpected response. Please verify your CHAPA_SECRET_KEY.',
          });
          return;
        }

        if (!chapaRes.ok || chapaJson.status !== 'success' || !chapaJson.data?.checkout_url) {
          const detail = formatChapaMessage(
            chapaJson.message,
            'Chapa could not initialize this transaction.',
          );
          res.status(400).json({ error: detail });
          return;
        }

        const pendingToken = signPendingToken({
          txRef,
          gateway: 'chapa',
          userId: user.uid,
          order,
          exp: Date.now() + 30 * 60 * 1000,
        });

        res.json({
          gateway: 'chapa',
          checkoutUrl: chapaJson.data.checkout_url,
          reference: txRef,
          pendingToken,
          order,
        });
      } catch {
        res.status(500).json({ error: 'Unable to reach Chapa checkout service right now.' });
      }
    },
  );

  app.post(
    '/api/payments/verify',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const user = req.authUser!;
      const body = (req.body || {}) as Record<string, unknown>;
      const gateway = body.gateway ?? 'chapa';
      const reference = typeof body.reference === 'string' ? body.reference.trim() : '';
      const pendingToken = typeof body.pendingToken === 'string' ? body.pendingToken.trim() : '';

      if (gateway !== 'chapa' || !reference || !pendingToken) {
        res.status(400).json({ error: 'Missing payment verification parameters.' });
        return;
      }

      if (!/^[a-zA-Z0-9_\-]+$/.test(reference)) {
        res.status(400).json({ error: 'Invalid payment reference format.' });
        return;
      }

      if (consumedRefs.has(reference)) {
        res.status(409).json({ error: 'This payment reference has already been redeemed.' });
        return;
      }

      const pending = verifyPendingToken(pendingToken);
      if (!pending || pending.userId !== user.uid || pending.gateway !== 'chapa' || pending.txRef !== reference) {
        res.status(401).json({ error: 'Payment session token is invalid or expired.' });
        return;
      }

      const chapaKey = getChapaKey();
      if (!chapaKey) {
        res.status(422).json({ error: 'Chapa gateway key is missing on server.' });
        return;
      }

      try {
        const verifyRes = await fetch(
          `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(reference)}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${chapaKey}`,
            },
          },
        );

        const verifyText = await verifyRes.text();
        let verifyJson: {
          status?: string;
          message?: unknown;
          data?: {
            status?: string;
            amount?: string | number;
            currency?: string;
            reference?: string;
          };
        } = {};
        try {
          verifyJson = JSON.parse(verifyText);
        } catch {
          res.status(422).json({ error: 'Chapa verification returned a non-JSON response.' });
          return;
        }

        const paidAmount = Number(verifyJson.data?.amount ?? 0);
        const currency = String(verifyJson.data?.currency ?? '').toUpperCase();
        const isSuccess =
          verifyRes.ok &&
          verifyJson.status === 'success' &&
          verifyJson.data?.status === 'success' &&
          currency === 'ETB' &&
          paidAmount >= pending.order.dueNowAmount;

        if (!isSuccess) {
          res.status(402).json({
            error: 'Payment has not been settled at Chapa yet. No pitch slot was charged.',
          });
          return;
        }

        consumedRefs.add(reference);
        res.json({
          verified: true,
          gateway: 'chapa',
          paymentRef: reference,
          cardLast4: reference.slice(-4).toUpperCase(),
          order: pending.order,
        });
      } catch {
        res.status(500).json({ error: 'Unable to verify payment with Chapa.' });
      }
    },
  );

  // Ensure unknown /api/* routes and API errors always return JSON instead of HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.originalUrl.startsWith('/api/')) {
      const msg = err instanceof Error ? err.message : 'Internal server error';
      res.status(500).json({ error: msg });
      return;
    }
    next(err);
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      const url = req.originalUrl;
      if (url.startsWith('/api/')) {
        next();
        return;
      }
      try {
        let html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        html = await vite.transformIndexHtml(url, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Touchline server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
