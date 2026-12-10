import type { Request, Response } from "express";
import { z } from "zod";
import { env } from "../configs/env.js";
import { hmacSha256, safeEqualHex } from "../utils/crypto.js";
import { unauthorized } from "../utils/errors.js";
import { verificationService } from "../services/verification.service.js";

export const completeSchema = z.object({ sessionId: z.uuid("Invalid verification session") });

const WEBHOOK_MAX_SKEW_S = 300;

/** Didit's X-Signature: hex HMAC-SHA256 of the raw body; X-Timestamp bounds replays. */
export function verifyWebhookSignature(raw: Buffer, signature: string | undefined, timestamp: string | undefined, now = Date.now()) {
  const ts = Number(timestamp);
  if (!signature || !Number.isFinite(ts) || Math.abs(now / 1000 - ts) > WEBHOOK_MAX_SKEW_S) return false;
  return safeEqualHex(hmacSha256(env.DIDIT_WEBHOOK_SECRET, raw), signature);
}

const webhookPayload = z.object({ session_id: z.uuid() });

export const verificationController = {
  async start(req: Request, res: Response) {
    res.status(201).json(await verificationService.start(req.user!));
  },

  async complete(req: Request, res: Response) {
    res.json(await verificationService.complete(req.user!, req.body.sessionId));
  },

  async webhook(req: Request, res: Response) {
    const raw = req.body as Buffer;
    if (!Buffer.isBuffer(raw) || !verifyWebhookSignature(raw, req.get("x-signature"), req.get("x-timestamp"))) {
      throw unauthorized("Invalid signature.");
    }
    let body: unknown;
    try {
      body = JSON.parse(raw.toString("utf8"));
    } catch {
      body = null;
    }
    const payload = webhookPayload.safeParse(body);
    // Acknowledge events we don't care about so Didit stops retrying them.
    if (payload.success) await verificationService.handleWebhook(payload.data.session_id);
    res.status(204).end();
  },
};
