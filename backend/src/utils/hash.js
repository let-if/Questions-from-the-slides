import bcrypt from "bcrypt";
import { createHash } from "crypto";

export const hashPassword = (plain) => bcrypt.hash(plain, 12);
export const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

// refresh tokens are stored hashed, never in plain text
export const sha256 = (value) => createHash("sha256").update(value).digest("hex");