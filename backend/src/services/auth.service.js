import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { comparePassword, hashPassword, sha256 } from "../utils/hash.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import jwt from "jsonwebtoken";

const toPublicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  university: u.university,
  department: u.department,
  language: u.language,
});

async function issueTokens(userId) {
  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);
  const { exp } = jwt.decode(refreshToken);

  await prisma.refreshToken.create({
    data: {
      tokenHash: sha256(refreshToken),
      userId,
      expiresAt: new Date(exp * 1000),
    },
  });

  return { accessToken, refreshToken };
}

export async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "This email is already registered. Please log in.");

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password) },
  });

  return { user: toPublicUser(user), ...(await issueTokens(user.id)) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await comparePassword(password, user.passwordHash));
  if (!valid) throw new ApiError(401, "Invalid email or password");

  return { user: toPublicUser(user), ...(await issueTokens(user.id)) };
}

export async function refresh(refreshToken) {
  try {
    verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(refreshToken) },
  });
  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  // rotate: old token is revoked, a new pair is issued
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
  return issueTokens(stored.userId);
}

export async function logout(refreshToken) {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: sha256(refreshToken) },
    data: { revoked: true },
  });
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "User not found");
  return toPublicUser(user);
}