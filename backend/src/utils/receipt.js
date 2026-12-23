import { ApiError } from "./ApiError.js";

// Receipt formats (from the receipts the two services give their customers):
// - CBE (new app):   https://mbreciept.cbe.com.et/<ReceiptID>
// - CBE (older/PDF): https://apps.cbe.com.et:100/?id=FT<10 chars>[8-digit account ending]
// - Telebirr:        https://transactioninfo.ethiotelecom.et/receipt/<10-character transaction number>
// These checks prove the FORMAT only. They cannot prove that money was received.

const CBE_HOSTS = new Set(["mbreciept.cbe.com.et", "apps.cbe.com.et"]);
const TELEBIRR_HOSTS = new Set(["transactioninfo.ethiotelecom.et", "leul.et", "www.leul.et"]);

const FT_RE = /^(FT[A-Z0-9]{10})(\d{8})?$/;
const CBE_RECEIPT_ID_RE = /^[A-Za-z0-9_-]{8,40}$/;
const TELEBIRR_ID_RE = /^[A-Za-z0-9]{10}$/;

const invalid = (message) => new ApiError(400, message, [{ code: "INVALID_REFERENCE" }]);

const firstUrl = (text) => {
  const m = text.match(/https?:\/\/[^\s"'<>]+/i);
  return m ? m[0] : null;
};

function fromFt(rawId, cbeAccount) {
  const m = String(rawId).trim().toUpperCase().match(FT_RE);
  if (!m) {
    throw invalid("This CBE reference does not look right. Copy the receipt link or the reference that starts with FT.");
  }
  const ft = m[1];
  const suffix = m[2] ?? null;
  const ours = String(cbeAccount ?? "").slice(-8);

  return {
    key: `CBE:${ft}`,
    link: suffix ? `https://apps.cbe.com.et:100/?id=${ft}${suffix}` : null,
    // only a hint for the admin: the 8 digits in old-style links are an account ending
    note: suffix && ours && suffix !== ours ? "Account ending in the link differs from ours" : null,
  };
}

function cbeReceiptId(id) {
  if (!CBE_RECEIPT_ID_RE.test(id)) {
    throw invalid("This CBE receipt link or ID does not look right. Copy it again from your CBE receipt.");
  }
  return { key: `CBE:${id.toLowerCase()}`, link: `https://mbreciept.cbe.com.et/${id}`, note: null };
}

function telebirrId(id) {
  if (!TELEBIRR_ID_RE.test(id)) {
    throw invalid("This Telebirr receipt link or transaction number does not look right. Copy it again from your Telebirr receipt.");
  }
  const up = id.toUpperCase();
  return { key: `TELEBIRR:${up}`, link: `https://transactioninfo.ethiotelecom.et/receipt/${up}`, note: null };
}

function fromUrl(method, raw, cbeAccount) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw invalid("That link is not valid. Paste the full receipt link.");
  }
  if (url.protocol !== "https:") throw invalid("The receipt link must start with https://");
  const host = url.hostname.toLowerCase();

  if (method === "CBE") {
    if (!CBE_HOSTS.has(host)) {
      throw invalid("This is not a CBE receipt link. It should start with https://mbreciept.cbe.com.et/ or https://apps.cbe.com.et");
    }
    if (host === "mbreciept.cbe.com.et") {
      const id = url.searchParams.get("id") ?? url.pathname.split("/").filter(Boolean).pop() ?? "";
      return cbeReceiptId(id);
    }
    return fromFt(url.searchParams.get("id") ?? "", cbeAccount);
  }

  if (!TELEBIRR_HOSTS.has(host)) {
    throw invalid("This is not a Telebirr receipt link. It should start with https://transactioninfo.ethiotelecom.et/");
  }
  const id =
    url.searchParams.get("transactionno") ??
    url.searchParams.get("reference") ??
    url.pathname.split("/").filter(Boolean).pop() ??
    "";
  return telebirrId(id);
}

function fromToken(method, token, cbeAccount) {
  if (method === "CBE") {
    if (FT_RE.test(token.toUpperCase())) return fromFt(token, cbeAccount);
    return cbeReceiptId(token);
  }
  return telebirrId(token);
}

/** Returns { key, link, note }. `key` is the unique, normalised transaction identifier. */
export function parseReference(method, input, { cbeAccount } = {}) {
  const text = String(input ?? "").trim();
  if (text.length < 6 || text.length > 400) {
    throw invalid("Paste the receipt link or the transaction number.");
  }
  const url = firstUrl(text);
  if (url) return fromUrl(method, url, cbeAccount);
  return fromToken(method, text.replace(/\s+/g, ""), cbeAccount);
}

// a link the admin can open to look at the official receipt
export function receiptUrl(payment, cbeAccount) {
  if (payment.link) return payment.link;
  const [kind, id] = String(payment.reference).split(":");
  if (kind === "TELEBIRR") return `https://transactioninfo.ethiotelecom.et/receipt/${id}`;
  if (kind === "CBE" && /^FT/.test(id)) {
    const ours = String(cbeAccount ?? "").slice(-8);
    return ours ? `https://apps.cbe.com.et:100/?id=${id}${ours}` : null;
  }
  if (kind === "CBE") return `https://mbreciept.cbe.com.et/${id}`;
  return null;
}
