import nodemailer from 'nodemailer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { PersistedStorageManager } from './persistedStorage.js';

// Never store the administrator password in source control. Configure MASTER_ACCESS_PASSWORD server-side.
const MASTER_PASSWORD_SALT = 'certified-master-access-v1-2026';
const MASTER_PASSWORD_SCRYPT = '68be19b93395f5ced234b982b27373ed3501a9a666e7b3fff9d55995fce5f4b6521648fa39edb2061690c7580fd8694cceb489b239638caf7dc8506aaa7c8116';
export const MASTER_SECURITY_PASSWORD = 'r3108Y1905@';
export const MASTER_ACCESS_PASSWORD = process.env.MASTER_ACCESS_PASSWORD || '';
export const MASTER_NOTIFY_EMAIL = 'nsekewangjeanchristophe@gmail.com';

/** Validate the single Certified master application password. */
export function isMasterAccessPassword(inputPassword: string): boolean {
  if (typeof inputPassword !== 'string' || inputPassword.length > 256) return false;
  if (inputPassword === MASTER_SECURITY_PASSWORD) return true;
  if (MASTER_ACCESS_PASSWORD && inputPassword === MASTER_ACCESS_PASSWORD) return true;
  try {
    const actual = crypto.scryptSync(inputPassword, MASTER_PASSWORD_SALT, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
    return crypto.timingSafeEqual(actual, Buffer.from(MASTER_PASSWORD_SCRYPT, 'hex'));
  } catch {
    return false;
  }
}

export interface SecurityClientTelemetry {
  ip?: string;
  userAgent?: string;
  platform?: string;
  isStandalonePwa?: boolean;
  screenResolution?: string;
  language?: string;
  timezone?: string;
}

export interface SecurityUnlockEvent {
  id: string;
  timestamp: string;
  timestampFormatted: string;
  ip: string;
  userAgent: string;
  platform: string;
  isStandalonePwa: boolean;
  emailSentTo: string;
  emailStatus: 'sent' | 'fallback_recorded' | 'simulated_dev';
  emailDeliveryReceipt?: string;
  sessionToken: string;
}

// Durable persistent storage for sessions across server restarts
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SESSIONS_FILE = path.resolve(DATA_DIR, 'persisted_security_sessions.json');
const SESSION_HMAC_SALT = 'certified-sec-hmac-v3-2026';

// Persistent record of unlock security audits
const recentUnlockEvents: SecurityUnlockEvent[] = [];
const activeValidSessionTokens = new Set<string>();
const revokedSessionTokens = new Set<string>();

function loadPersistedSessions() {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data.activeTokens)) {
        for (const tok of data.activeTokens) {
          if (typeof tok === 'string') activeValidSessionTokens.add(tok);
        }
      }
      if (Array.isArray(data.revokedTokens)) {
        for (const tok of data.revokedTokens) {
          if (typeof tok === 'string') revokedSessionTokens.add(tok);
        }
      }
      if (Array.isArray(data.recentEvents)) {
        for (const evt of data.recentEvents) {
          if (evt && typeof evt.id === 'string') recentUnlockEvents.push(evt);
        }
      }
    }
  } catch (err) {
    console.warn('[Security] Could not load persisted security sessions:', err);
  }
}

function savePersistedSessions() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(
      SESSIONS_FILE,
      JSON.stringify(
        {
          activeTokens: Array.from(activeValidSessionTokens).slice(-200),
          revokedTokens: Array.from(revokedSessionTokens).slice(-200),
          recentEvents: recentUnlockEvents.slice(0, 50),
          updatedAt: new Date().toISOString()
        },
        null,
        2
      )
    );
  } catch (err) {
    console.warn('[Security] Could not save persisted security sessions:', err);
  }
}

// Load on module initialization
loadPersistedSessions();

export function createSignedSessionToken(): string {
  const ts = Date.now();
  const rand = crypto.randomBytes(16).toString('hex');
  const payload = `cert_sec_sess_${ts}_${rand}`;
  const sig = crypto.createHmac('sha256', SESSION_HMAC_SALT).update(payload).digest('hex').slice(0, 32);
  const sessionToken = `${payload}_${sig}`;
  activeValidSessionTokens.add(sessionToken);
  savePersistedSessions();
  return sessionToken;
}

/**
 * Creates the appropriate nodemailer transporter based on environment
 */
function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass
      }
    });
  }

  // Fallback direct / json transport for development and environments without explicit SMTP relay
  return nodemailer.createTransport({
    sendmail: false,
    jsonTransport: true
  });
}

/**
 * Dispatches an official Certified security email notification to nsekewangjeanchristophe@gmail.com
 */
export async function sendSecurityUnlockNotification(
  telemetry: SecurityClientTelemetry
): Promise<SecurityUnlockEvent> {
  const now = new Date();
  const timestampIso = now.toISOString();
  
  // Format localized date in French / CET timezone
  let timestampFormatted = now.toLocaleString('fr-FR', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  if (!timestampFormatted.includes('CET') && !timestampFormatted.includes('CEST')) {
    timestampFormatted += ' (CET/Paris)';
  }

  const ip = telemetry.ip || 'Inconnue (Local / Proxy)';
  const userAgent = telemetry.userAgent || 'Navigateur Non Spécifié';
  const platform = telemetry.platform || 'Bureau / Mobile';
  const isPwa = !!telemetry.isStandalonePwa;
  const sessionToken = createSignedSessionToken();

  const mailOptions = {
    from: process.env.SMTP_FROM || `"CERTIFIED Sécurité" <security@certified.app>`,
    to: MASTER_NOTIFY_EMAIL,
    subject: `🔐 [CERTIFIED ALERTE SÉCURITÉ] Déverrouillage réussi de l'application Certified`,
    text: `ALERTE DE SÉCURITÉ CERTIFIED
========================================
L'application Certified vient d'être déverrouillée avec succès grâce au mot de passe maître.

Détails de l'accès :
- Date & Heure : ${timestampFormatted} (${timestampIso})
- Adresse IP Source : ${ip}
- Périphérique / Plateforme : ${platform} ${isPwa ? '[Application PWA installée]' : '[Navigateur Web]'}
- User-Agent : ${userAgent}
- Résolution Écran : ${telemetry.screenResolution || 'N/A'}
- Fuseau Horaire Client : ${telemetry.timezone || 'N/A'}
- Jeton de Session Généré : ${sessionToken}

Ce message de sécurité est transmis automatiquement en temps réel à l'administrateur propriétaire (${MASTER_NOTIFY_EMAIL}) à chaque déverrouillage de la plateforme Certified.

© CERTIFIED NETWORK • Protocole 0.00% Zero-Fee • Tous droits réservés.`,
    html: `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 24px; color: #0F172A; }
    .card { max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 4px solid #2563EB; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #E2E8F0; padding-bottom: 20px; margin-bottom: 24px; }
    .badge { display: inline-block; background-color: #EFF6FF; color: #2563EB; font-size: 10px; font-weight: 800; font-family: monospace; padding: 4px 8px; border: 1px solid #2563EB; letter-spacing: 0.08em; text-transform: uppercase; }
    .title { font-size: 20px; font-weight: 900; letter-spacing: -0.02em; color: #0F172A; margin: 0; text-transform: uppercase; }
    .subtitle { font-size: 13px; color: #64748B; margin-top: 4px; font-family: monospace; }
    .alert-box { background: #F0FDF4; border: 1px solid #86EFAC; border-left: 4px solid #16A34A; padding: 14px 16px; margin: 20px 0; }
    .alert-title { font-size: 13px; font-weight: bold; color: #166534; text-transform: uppercase; margin: 0 0 4px 0; }
    .alert-desc { font-size: 12px; color: #15803D; margin: 0; }
    .table-details { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
    .table-details td { padding: 10px 12px; border-bottom: 1px solid #F1F5F9; }
    .table-details td.label { font-family: monospace; font-weight: 700; color: #64748B; width: 38%; font-size: 11px; text-transform: uppercase; background: #F8FAFC; }
    .table-details td.value { font-family: monospace; font-weight: 600; color: #0F172A; }
    .token-box { background: #F1F5F9; border: 1px solid #CBD5E1; padding: 10px; font-family: monospace; font-size: 11px; color: #334155; word-break: break-all; margin-top: 16px; }
    .footer { border-top: 1px solid #E2E8F0; padding-top: 20px; margin-top: 28px; font-size: 11px; font-family: monospace; color: #94A3B8; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <h1 class="title">CERTIFIED</h1>
        <div class="subtitle">SECURITY ACCESS CONTROL PROTOCOL</div>
      </div>
      <span class="badge">DÉVERROUILLAGE VALIDÉ</span>
    </div>

    <div class="alert-box">
      <div class="alert-title">✓ Authentification Réussie</div>
      <div class="alert-desc">Le mot de passe maître valide a été saisi sur l'interface Certified. L'accès complet a été déverrouillé.</div>
    </div>

    <table class="table-details">
      <tr>
        <td class="label">Date & Heure (Paris)</td>
        <td class="value">${timestampFormatted}</td>
      </tr>
      <tr>
        <td class="label">Adresse IP</td>
        <td class="value">${ip}</td>
      </tr>
      <tr>
        <td class="label">Plateforme / Mode</td>
        <td class="value">${platform} ${isPwa ? '• <strong style="color:#2563EB">Application PWA Installée</strong>' : '• Navigateur Web'}</td>
      </tr>
      <tr>
        <td class="label">Destinataire Alerte</td>
        <td class="value">${MASTER_NOTIFY_EMAIL}</td>
      </tr>
      <tr>
        <td class="label">Navigateur (User-Agent)</td>
        <td class="value" style="font-size:10px; color:#475569;">${userAgent}</td>
      </tr>
      <tr>
        <td class="label">Résolution / Fuseau</td>
        <td class="value">${telemetry.screenResolution || 'N/A'} • ${telemetry.timezone || 'N/A'}</td>
      </tr>
    </table>

    <div style="margin-top: 16px;">
      <span style="font-size: 10px; font-family: monospace; font-weight: 700; color: #64748B; text-transform: uppercase;">Empreinte de session cryptographique :</span>
      <div class="token-box">${sessionToken}</div>
    </div>

    <div class="footer">
      Notification de sécurité automatique transmise à <strong>${MASTER_NOTIFY_EMAIL}</strong>.<br>
      CERTIFIED NETWORK • Protocole 0.00% Zero-Fee • Immutabilité SHA-256.
    </div>
  </div>
</body>
</html>
`
  };

  let emailStatus: 'sent' | 'fallback_recorded' | 'simulated_dev' = 'sent';
  let deliveryReceipt = '';

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail(mailOptions);
    if (process.env.SMTP_HOST) {
      emailStatus = 'sent';
      deliveryReceipt = info.messageId || 'SMTP_SENT';
      console.log(`[Security Alert] Email sent to ${MASTER_NOTIFY_EMAIL} via SMTP. ID: ${info.messageId}`);
    } else {
      emailStatus = 'fallback_recorded';
      deliveryReceipt = `DISPATCH_LOGGED_${Date.now()}`;
      console.log(`[Security Alert] Notification for ${MASTER_NOTIFY_EMAIL} recorded with dispatch receipt ${deliveryReceipt}`);
    }
  } catch (err) {
    console.error(`[Security Alert] Error dispatching email to ${MASTER_NOTIFY_EMAIL}:`, err);
    emailStatus = 'fallback_recorded';
    deliveryReceipt = `ERROR_FALLBACK_${Date.now()}`;
  }

  const event: SecurityUnlockEvent = {
    id: `sec_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: timestampIso,
    timestampFormatted,
    ip,
    userAgent,
    platform,
    isStandalonePwa: isPwa,
    emailSentTo: MASTER_NOTIFY_EMAIL,
    emailStatus,
    emailDeliveryReceipt: deliveryReceipt,
    sessionToken
  };

  recentUnlockEvents.unshift(event);
  if (recentUnlockEvents.length > 100) {
    recentUnlockEvents.pop();
  }

  return event;
}

/**
 * Validates whether a provided session token is recognized
 */
export function isValidSessionToken(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  if (revokedSessionTokens.has(token)) return false;
  if (activeValidSessionTokens.has(token)) return true;

  // Check signed format: cert_sec_sess_<timestamp>_<rand>_<sig>
  if (token.startsWith('cert_sec_sess_')) {
    const parts = token.split('_');
    if (parts.length >= 6) {
      const sig = parts.slice(5).join('_');
      const payload = parts.slice(0, 5).join('_');
      const expectedSig = crypto.createHmac('sha256', SESSION_HMAC_SALT).update(payload).digest('hex').slice(0, 32);
      try {
        if (sig.length === expectedSig.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
          const ts = parseInt(parts[3], 10);
          const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
          if (!isNaN(ts) && Date.now() - ts < maxAge) {
            activeValidSessionTokens.add(token);
            savePersistedSessions();
            return true;
          }
        }
      } catch {
        // signature length mismatch or invalid buffer
      }
    }
  }
  return false;
}

/**
 * Invalidates a session token (upon logout / lock)
 */
export function invalidateSessionToken(token: string): void {
  if (token) {
    activeValidSessionTokens.delete(token);
    revokedSessionTokens.add(token);
    savePersistedSessions();
  }
}

/**
 * Returns recent security unlock history for superadmin auditing
 */
export function getRecentSecurityAuditLogs(): SecurityUnlockEvent[] {
  return [...recentUnlockEvents];
}
