import fs from "fs/promises";
import JSZip from "jszip";
import { extractText, getDocumentProxy } from "unpdf";
import { cleanText } from "../utils/cleanText.js";
import { ParseError } from "../utils/ParseError.js";

const MAX_XML_CHARS = 5 * 1024 * 1024; // guard against huge/malicious slide XML

/** Returns [{ slideNumber, text }] in reading order. */
export async function parseFile(filePath, ext) {
  const buffer = await fs.readFile(filePath);
  if (ext === ".pdf") return parsePdf(buffer);
  if (ext === ".pptx") return parsePptx(buffer);
  throw new ParseError("Unsupported file type.");
}

// ---------- PDF ----------
async function parsePdf(buffer) {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  try {
    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((t, i) => ({ slideNumber: i + 1, text: cleanText(t) }));
  } finally {
    await pdf.destroy?.();
  }
}

// ---------- PPTX ----------
const decodeXml = (s) =>
  s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

function extractSlideText(xml) {
  return xml
    .split("</a:p>") // one paragraph per piece
    .map((para) => {
      const withBreaks = para.replace(/<a:br\s*\/?>/g, "<a:t>\n</a:t>");
      return [...withBreaks.matchAll(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g)]
        .map((m) => decodeXml(m[1]))
        .join("");
    })
    .filter((line) => line.trim().length > 0)
    .join("\n");
}

async function parsePptx(buffer) {
  let zip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch {
    throw new ParseError("This PowerPoint file could not be opened. It may be corrupted.");
  }

  const presXml = await zip.file("ppt/presentation.xml")?.async("string");
  const relsXml = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (!presXml || !relsXml) {
    throw new ParseError("This file is not a valid PowerPoint presentation.");
  }

  // 1) slide order as defined in presentation.xml
  const orderedRIds = [...presXml.matchAll(/<p:sldId\b[^>]*\br:id="([^"]+)"/g)].map((m) => m[1]);

  // 2) rId -> slide file
  const targets = new Map();
  for (const m of relsXml.matchAll(/<Relationship\b[^>]*>/g)) {
    const id = /\bId="([^"]+)"/.exec(m[0])?.[1];
    const target = /\bTarget="([^"]+)"/.exec(m[0])?.[1];
    if (id && target) targets.set(id, target);
  }

  let slidePaths = orderedRIds
    .map((rId) => targets.get(rId))
    .filter(Boolean)
    .map((t) => (t.startsWith("/") ? t.slice(1) : `ppt/${t}`));

  // fallback: numeric file order if the order info is missing
  if (slidePaths.length === 0) {
    slidePaths = Object.keys(zip.files)
      .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a, b) => parseInt(a.match(/(\d+)\.xml$/)[1]) - parseInt(b.match(/(\d+)\.xml$/)[1]));
  }

  const slides = [];
  for (let i = 0; i < slidePaths.length; i++) {
    const xml = (await zip.file(slidePaths[i])?.async("string")) ?? "";
    const text = xml.length > MAX_XML_CHARS ? "" : cleanText(extractSlideText(xml));
    slides.push({ slideNumber: i + 1, text });
  }
  return slides;
}