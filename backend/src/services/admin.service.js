import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { receiptUrl } from "../utils/receipt.js";

const clampInt = (v, min, max, fallback) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};

export async function getStats() {
  const now = new Date();
  const [users, pro, pendingReview, blocked, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { proUntil: { gt: now }, blockedAt: null } }),
    prisma.payment.count({ where: { status: "ACTIVE", reviewedAt: null } }),
    prisma.user.count({ where: { blockedAt: { not: null } } }),
    prisma.payment.aggregate({ where: { status: "ACTIVE" }, _sum: { amount: true } }),
  ]);
  return { users, pro, pendingReview, blocked, revenue: revenue._sum.amount ?? 0 };
}

export async function listPayments({ status = "review", q = "", page = 1, limit = 20 }) {
  const take = clampInt(limit, 1, 50, 20);
  const current = clampInt(page, 1, 10_000, 1);

  const where = {};
  if (status === "review") {
    where.status = "ACTIVE";
    where.reviewedAt = null;
  } else if (status === "checked") {
    where.status = "ACTIVE";
    where.reviewedAt = { not: null };
  } else if (status === "blocked") {
    where.status = "REVOKED";
  }

  const search = String(q ?? "").trim();
  if (search) {
    where.OR = [
      { reference: { contains: search, mode: "insensitive" } },
      { user: { email: { contains: search, mode: "insensitive" } } },
      { user: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * take,
      take,
      include: {
        user: { select: { id: true, name: true, email: true, blockedAt: true, blockReason: true } },
        screenshot: { select: { id: true } },
      },
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    items: items.map((p) => ({
      id: p.id,
      createdAt: p.createdAt,
      plan: p.plan,
      method: p.method,
      amount: p.amount,
      reference: p.reference,
      openUrl: receiptUrl(p, env.billing.cbeAccount),
      note: p.note,
      status: p.status,
      endsAt: p.endsAt,
      reviewedAt: p.reviewedAt,
      revokedAt: p.revokedAt,
      revokeReason: p.revokeReason,
      hasScreenshot: !!p.screenshot,
      user: p.user,
    })),
    total,
    page: current,
    limit: take,
  };
}

export async function getScreenshot(paymentId) {
  const shot = await prisma.paymentScreenshot.findUnique({ where: { paymentId } });
  if (!shot) throw new ApiError(404, "No screenshot for this payment");
  return { mimeType: shot.mimeType, data: Buffer.from(shot.data) };
}

export async function markReviewed(paymentId) {
  const res = await prisma.payment.updateMany({
    where: { id: paymentId, reviewedAt: null },
    data: { reviewedAt: new Date() },
  });
  if (res.count === 0) {
    const exists = await prisma.payment.findUnique({ where: { id: paymentId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Payment not found");
  }
}

export async function blockUser(adminId, userId, reason) {
  if (adminId === userId) throw new ApiError(400, "You cannot block yourself.");

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, isAdmin: true } });
  if (!user) throw new ApiError(404, "User not found");
  if (user.isAdmin) throw new ApiError(400, "Admins cannot be blocked.");

  const now = new Date(); // the same moment is stored on the user and on the revoked payments
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { blockedAt: now, blockReason: reason, proUntil: null, proPlan: null },
    }),
    prisma.payment.updateMany({
      where: { userId, status: "ACTIVE" },
      data: { status: "REVOKED", revokedAt: now, revokeReason: reason, reviewedAt: now },
    }),
  ]);
}

export async function unblockUser(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, blockedAt: true } });
  if (!user) throw new ApiError(404, "User not found");
  if (!user.blockedAt) throw new ApiError(409, "This user is not blocked.");

  // give back the payments that were revoked by this block
  const revoked = await prisma.payment.findMany({
    where: { userId, status: "REVOKED", revokedAt: user.blockedAt },
    select: { id: true, plan: true, endsAt: true },
  });

  const now = Date.now();
  const stillValid = revoked.filter((p) => p.endsAt.getTime() > now).sort((a, b) => b.endsAt - a.endsAt);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        blockedAt: null,
        blockReason: null,
        proUntil: stillValid[0]?.endsAt ?? null,
        proPlan: stillValid[0]?.plan ?? null,
      },
    }),
    prisma.payment.updateMany({
      where: { id: { in: revoked.map((p) => p.id) } },
      data: { status: "ACTIVE", revokedAt: null, revokeReason: null },
    }),
  ]);
}

export async function listUsers({ q = "", page = 1, limit = 20 }) {
  const take = clampInt(limit, 1, 50, 20);
  const current = clampInt(page, 1, 10_000, 1);

  const search = String(q ?? "").trim();
  const where = search
    ? { OR: [{ email: { contains: search, mode: "insensitive" } }, { name: { contains: search, mode: "insensitive" } }] }
    : {};

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * take,
      take,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        isAdmin: true,
        uploadCount: true,
        proUntil: true,
        proPlan: true,
        blockedAt: true,
        blockReason: true,
        _count: { select: { documents: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const now = new Date();
  return {
    items: items.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      createdAt: u.createdAt,
      isAdmin: u.isAdmin,
      isPro: !!u.proUntil && u.proUntil > now && !u.blockedAt,
      proUntil: u.proUntil,
      proPlan: u.proPlan,
      blockedAt: u.blockedAt,
      blockReason: u.blockReason,
      uploads: Math.max(u.uploadCount, u._count.documents),
    })),
    total,
    page: current,
    limit: take,
  };
}
