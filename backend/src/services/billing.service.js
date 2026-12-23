import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { parseReference } from "../utils/receipt.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export function plans() {
  const b = env.billing;
  return {
    MONTHLY: { id: "MONTHLY", price: b.priceMonthly, days: 30, saves: 0 },
    YEARLY: { id: "YEARLY", price: b.priceYearly, days: 365, saves: Math.max(0, b.priceMonthly * 12 - b.priceYearly) },
  };
}

/** What this user is allowed to do right now. */
export async function getAccess(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isAdmin: true, uploadCount: true, proUntil: true, proPlan: true, blockedAt: true, blockReason: true },
  });
  if (!user) throw new ApiError(401, "Account not found");

  const docCount = await prisma.document.count({ where: { userId } });
  const now = new Date();
  const blocked = !!user.blockedAt;
  const isPro = user.isAdmin || (!!user.proUntil && user.proUntil > now && !blocked);

  // deleting a document does not give the free upload back
  const freeUsed = Math.max(user.uploadCount, docCount);
  const freeLimit = env.billing.freeUploads;

  return {
    isAdmin: user.isAdmin,
    isPro,
    plan: isPro && !user.isAdmin ? user.proPlan : null,
    proUntil: isPro && !user.isAdmin ? user.proUntil : null,
    blocked,
    blockReason: blocked ? user.blockReason : null,
    blockedAt: blocked ? user.blockedAt : null,
    freeLimit,
    freeUsed,
    canUpload: isPro || (!blocked && freeUsed < freeLimit),
  };
}

export async function getBillingStatus(userId) {
  const access = await getAccess(userId);
  const last = await prisma.payment.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { plan: true, method: true, amount: true, status: true, createdAt: true, endsAt: true },
  });

  return {
    ...access,
    plans: Object.values(plans()),
    payment: {
      accountName: env.billing.accountName,
      cbeAccount: env.billing.cbeAccount,
      telebirrNumber: env.billing.telebirrNumber,
    },
    lastPayment: last,
  };
}

export async function recordUpload(userId) {
  await prisma.user.update({ where: { id: userId }, data: { uploadCount: { increment: 1 } } });
}

function looksLikeImage(buf) {
  if (!buf || buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const webp = buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP";
  return jpeg || png || webp;
}

const duplicate = () =>
  new ApiError(409, "This transaction was already used. Each payment can only be used once.", [
    { code: "DUPLICATE_REFERENCE" },
  ]);

/**
 * Checks the receipt reference (format, host, not used before) and, when it is fine,
 * unlocks the subscription immediately. The admin reviews every payment afterwards.
 */
export async function submitPayment(userId, { plan, method, reference }, screenshot) {
  const cfg = plans()[plan];
  if (!cfg) throw new ApiError(400, "Invalid plan");

  if (!env.billing.cbeAccount && !env.billing.telebirrNumber) {
    throw new ApiError(503, "Payments are not set up yet. Please try again later.");
  }

  const parsed = parseReference(method, reference, { cbeAccount: env.billing.cbeAccount });

  if (screenshot && !looksLikeImage(screenshot.buffer)) {
    throw new ApiError(400, "The screenshot must be a JPEG, PNG or WEBP image.");
  }

  const existing = await prisma.payment.findUnique({ where: { reference: parsed.key }, select: { id: true } });
  if (existing) throw duplicate();

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { proUntil: true, blockedAt: true } });
  if (!user) throw new ApiError(401, "Account not found");

  // renewing while still subscribed adds time to the end of the current period
  const now = new Date();
  const base = user.proUntil && user.proUntil > now && !user.blockedAt ? user.proUntil : now;
  const endsAt = new Date(base.getTime() + cfg.days * DAY_MS);

  try {
    await prisma.$transaction([
      prisma.payment.create({
        data: {
          userId,
          plan,
          method,
          amount: cfg.price,
          reference: parsed.key,
          link: parsed.link,
          note: parsed.note,
          endsAt,
          ...(screenshot
            ? { screenshot: { create: { mimeType: screenshot.mimetype, size: screenshot.size, data: screenshot.buffer } } }
            : {}),
        },
      }),
      // a new valid payment also lifts an earlier block
      prisma.user.update({
        where: { id: userId },
        data: { proUntil: endsAt, proPlan: plan, blockedAt: null, blockReason: null },
      }),
    ]);
  } catch (err) {
    if (err?.code === "P2002") throw duplicate();
    throw err;
  }

  return getBillingStatus(userId);
}
