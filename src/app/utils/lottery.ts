import { LotteryTicket, DrawResult, Prize, PRIZE_RULES } from "../types";
import Tesseract from "tesseract.js";

export function checkWinning(ticket: LotteryTicket, drawResult: DrawResult): Prize | null {
  const matchedFront = ticket.frontBalls.filter(ball => 
    drawResult.frontBalls.includes(ball)
  ).length;
  const matchedBack = ticket.backBalls.filter(ball =>
    drawResult.backBalls.includes(ball)
  ).length;

  for (const rule of PRIZE_RULES) {
    if (rule.matchFront === matchedFront && rule.matchBack === matchedBack) {
      return {
        level: rule.level,
        amount: rule.amount,
        matchedFront,
        matchedBack,
      };
    }
  }

  return null;
}

export function generateRandomTicket(): { frontBalls: number[]; backBalls: number[] } {
  const frontBalls: number[] = [];
  while (frontBalls.length < 5) {
    const num = Math.floor(Math.random() * 35) + 1;
    if (!frontBalls.includes(num)) {
      frontBalls.push(num);
    }
  }
  frontBalls.sort((a, b) => a - b);
  const backBalls: number[] = [];
  while (backBalls.length < 2) {
    const num = Math.floor(Math.random() * 12) + 1;
    if (!backBalls.includes(num)) {
      backBalls.push(num);
    }
  }
  backBalls.sort((a, b) => a - b);
  return { frontBalls, backBalls };
}

function isValidFront(nums: number[]) {
  return nums.length === 5 && nums.every(n => n >= 1 && n <= 35) && new Set(nums).size === 5;
}

function isValidBack(nums: number[]) {
  return nums.length === 2 && nums.every(n => n >= 1 && n <= 12) && new Set(nums).size === 2;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

async function loadImage(dataUrl: string) {
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = dataUrl;
  });
}

async function createImageVariant(dataUrl: string, mode: "enhanced" | "binary") {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return dataUrl;
  }
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    let next = gray;
    if (mode === "enhanced") {
      next = clamp((gray - 128) * 2.1 + 128, 0, 255);
    } else {
      const contrasted = clamp((gray - 128) * 2.4 + 128, 0, 255);
      next = contrasted >= 160 ? 255 : 0;
    }
    data[i] = next;
    data[i + 1] = next;
    data[i + 2] = next;
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

async function buildImageVariants(imageDataUrl: string) {
  const enhanced = await createImageVariant(imageDataUrl, "enhanced");
  const binary = await createImageVariant(imageDataUrl, "binary");
  return [
    { name: "original", dataUrl: imageDataUrl, bonus: 0 },
    { name: "enhanced", dataUrl: enhanced, bonus: 8 },
    { name: "binary", dataUrl: binary, bonus: 12 },
  ];
}

function normalizeOcrText(text: string) {
  return text
    .toUpperCase()
    .replace(/[OQD]/g, "0")
    .replace(/[IL|!]/g, "1")
    .replace(/S/g, "5")
    .replace(/B/g, "8")
    .replace(/Z/g, "2")
    .replace(/[＋﹢]/g, "+")
    .replace(/[^0-9+\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNumberTokens(text: string) {
  return text.match(/\d{1,2}/g) || [];
}

function parseTokens(tokens: string[]) {
  return tokens.map(token => Number.parseInt(token, 10)).filter(n => Number.isFinite(n));
}

function extractByPlusSplit(text: string): { frontBalls: number[]; backBalls: number[] }[] {
  const found: { frontBalls: number[]; backBalls: number[] }[] = [];
  const plusIndexes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "+") {
      plusIndexes.push(i);
    }
  }
  for (const plusIndex of plusIndexes) {
    const left = text.slice(0, plusIndex);
    const right = text.slice(plusIndex + 1);
    const leftNumbers = parseTokens(extractNumberTokens(left).slice(-10));
    const rightNumbers = parseTokens(extractNumberTokens(right).slice(0, 6));
    for (let l = Math.max(0, leftNumbers.length - 8); l <= leftNumbers.length - 5; l++) {
      const front = leftNumbers.slice(l, l + 5);
      if (!isValidFront(front)) {
        continue;
      }
      for (let r = 0; r <= rightNumbers.length - 2; r++) {
        const back = rightNumbers.slice(r, r + 2);
        if (isValidBack(back)) {
          found.push({ frontBalls: front, backBalls: back });
        }
      }
    }
  }
  return found;
}

function extractBySlidingWindow(text: string): { frontBalls: number[]; backBalls: number[] }[] {
  const found: { frontBalls: number[]; backBalls: number[] }[] = [];
  const numbers = parseTokens(extractNumberTokens(text));
  for (let i = 0; i <= numbers.length - 7; i++) {
    const front = numbers.slice(i, i + 5);
    const back = numbers.slice(i + 5, i + 7);
    if (isValidFront(front) && isValidBack(back)) {
      found.push({ frontBalls: front, backBalls: back });
    }
  }
  return found;
}

function extractByStrictTwoDigitPattern(text: string): { frontBalls: number[]; backBalls: number[] }[] {
  const found: { frontBalls: number[]; backBalls: number[] }[] = [];
  const regex = /((?:\b\d{2}\b\s+){4}\b\d{2}\b)\s*\+\s*(\b\d{2}\b\s+\b\d{2}\b)/g;
  let match: RegExpExecArray | null = null;
  while ((match = regex.exec(text)) !== null) {
    const front = parseTokens(match[1].split(/\s+/).filter(Boolean));
    const back = parseTokens(match[2].split(/\s+/).filter(Boolean));
    if (isValidFront(front) && isValidBack(back)) {
      found.push({ frontBalls: front, backBalls: back });
    }
  }
  return found;
}

type Candidate = {
  frontBalls: number[];
  backBalls: number[];
  score: number;
};

function scoreCandidate(
  text: string,
  candidate: { frontBalls: number[]; backBalls: number[] },
  confidence: number,
  modeBonus: number,
  methodBonus: number,
  psm: number,
) {
  const hasPlus = text.includes("+") ? 12 : 0;
  const leadingZeroFront = candidate.frontBalls.filter(n => n <= 9 && new RegExp(`\\b0${n}\\b`).test(text)).length;
  const leadingZeroBack = candidate.backBalls.filter(n => n <= 9 && new RegExp(`\\b0${n}\\b`).test(text)).length;
  const psmBonus = psm === 7 ? 10 : psm === 6 ? 6 : 2;
  return confidence * 0.65 + modeBonus + methodBonus + psmBonus + hasPlus + (leadingZeroFront + leadingZeroBack) * 3;
}

function evaluateCandidates(text: string, confidence: number, modeBonus: number, psm: number): Candidate | null {
  const candidates: Candidate[] = [];
  for (const candidate of extractByStrictTwoDigitPattern(text)) {
    candidates.push({
      frontBalls: candidate.frontBalls,
      backBalls: candidate.backBalls,
      score: scoreCandidate(text, candidate, confidence, modeBonus, 80, psm),
    });
  }
  for (const candidate of extractByPlusSplit(text)) {
    candidates.push({
      frontBalls: candidate.frontBalls,
      backBalls: candidate.backBalls,
      score: scoreCandidate(text, candidate, confidence, modeBonus, 60, psm),
    });
  }
  for (const candidate of extractBySlidingWindow(text)) {
    candidates.push({
      frontBalls: candidate.frontBalls,
      backBalls: candidate.backBalls,
      score: scoreCandidate(text, candidate, confidence, modeBonus, 35, psm),
    });
  }
  if (candidates.length === 0) {
    return null;
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

export async function parseImageToTicket(imageDataUrl: string): Promise<{ frontBalls: number[]; backBalls: number[]; rawText: string }> {
  const imageVariants = await buildImageVariants(imageDataUrl);
  const psmList = [7, 6, 11];
  let best: Candidate | null = null;
  const rawTextBlocks: string[] = [];
  for (const variant of imageVariants) {
    for (const psm of psmList) {
      const result = await Tesseract.recognize(variant.dataUrl, "eng", {
        tessedit_char_whitelist: "0123456789+ ",
        preserve_interword_spaces: "1",
        tessedit_pageseg_mode: String(psm),
      } as any);
      const rawText = result.data.text || "";
      const normalizedText = normalizeOcrText(rawText);
      rawTextBlocks.push(`[${variant.name}-psm${psm}] ${rawText}`);
      const candidate = evaluateCandidates(normalizedText, result.data.confidence || 0, variant.bonus, psm);
      if (candidate && (!best || candidate.score > best.score)) {
        best = candidate;
      }
      if (best && best.score >= 155) {
        break;
      }
    }
    if (best && best.score >= 155) {
      break;
    }
  }
  if (best) {
    return {
      frontBalls: [...best.frontBalls].sort((a, b) => a - b),
      backBalls: [...best.backBalls].sort((a, b) => a - b),
      rawText: rawTextBlocks.join("\n"),
    };
  }
  throw new Error("未识别到有效号码");
}

export function formatCurrency(amount: number): string {
  if (amount >= 10000) {
    return `¥${(amount / 10000).toFixed(1)}万`;
  }
  return `¥${amount}`;
}
