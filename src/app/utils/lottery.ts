import { LotteryTicket, DrawResult, Prize, PRIZE_RULES } from "../types";

export function checkWinning(ticket: LotteryTicket, drawResult: DrawResult): Prize | null {
  const matchedRed = ticket.redBalls.filter(ball => 
    drawResult.redBalls.includes(ball)
  ).length;
  
  const matchedBlue = ticket.blueBall === drawResult.blueBall;

  for (const rule of PRIZE_RULES) {
    if (rule.matchRed === matchedRed && rule.matchBlue === matchedBlue) {
      return {
        level: rule.level,
        amount: rule.amount,
        matchedRed,
        matchedBlue,
      };
    }
  }

  return null;
}

export function generateRandomTicket(): { redBalls: number[]; blueBall: number } {
  const redBalls: number[] = [];
  while (redBalls.length < 6) {
    const num = Math.floor(Math.random() * 33) + 1;
    if (!redBalls.includes(num)) {
      redBalls.push(num);
    }
  }
  redBalls.sort((a, b) => a - b);
  
  const blueBall = Math.floor(Math.random() * 16) + 1;
  
  return { redBalls, blueBall };
}

export function parseImageToTicket(imageDataUrl: string): { redBalls: number[]; blueBall: number } {
  // 模拟OCR识别 - 实际应用中需要调用OCR API
  // 这里随机生成号码作为演示
  return generateRandomTicket();
}

export function formatCurrency(amount: number): string {
  if (amount >= 10000) {
    return `¥${(amount / 10000).toFixed(1)}万`;
  }
  return `¥${amount}`;
}
