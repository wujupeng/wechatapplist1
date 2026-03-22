export interface LotteryTicket {
  id: string;
  imageUrl: string;
  uploadDate: string;
  frontBalls: number[];
  backBalls: number[];
  drawDate: string;
  checked: boolean;
  prize?: Prize;
}

export interface DrawResult {
  id: string;
  date: string;
  period: string;
  frontBalls: number[];
  backBalls: number[];
}

export interface Prize {
  level: string;
  amount: number;
  matchedFront: number;
  matchedBack: number;
}

export const PRIZE_RULES = [
  { level: "一等奖", matchFront: 5, matchBack: 2, amount: 10000000 },
  { level: "二等奖", matchFront: 5, matchBack: 1, amount: 500000 },
  { level: "三等奖", matchFront: 5, matchBack: 0, amount: 5000 },
  { level: "三等奖", matchFront: 4, matchBack: 2, amount: 5000 },
  { level: "四等奖", matchFront: 4, matchBack: 1, amount: 300 },
  { level: "五等奖", matchFront: 4, matchBack: 0, amount: 150 },
  { level: "五等奖", matchFront: 3, matchBack: 2, amount: 150 },
  { level: "六等奖", matchFront: 3, matchBack: 1, amount: 15 },
  { level: "六等奖", matchFront: 2, matchBack: 2, amount: 15 },
  { level: "七等奖", matchFront: 3, matchBack: 0, amount: 5 },
  { level: "七等奖", matchFront: 2, matchBack: 1, amount: 5 },
  { level: "七等奖", matchFront: 1, matchBack: 2, amount: 5 },
  { level: "七等奖", matchFront: 0, matchBack: 2, amount: 5 },
];
