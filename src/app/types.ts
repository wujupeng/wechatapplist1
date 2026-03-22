export interface LotteryTicket {
  id: string;
  imageUrl: string;
  uploadDate: string;
  redBalls: number[];
  blueBall: number;
  drawDate: string;
  checked: boolean;
  prize?: Prize;
}

export interface DrawResult {
  id: string;
  date: string;
  period: string;
  redBalls: number[];
  blueBall: number;
}

export interface Prize {
  level: string;
  amount: number;
  matchedRed: number;
  matchedBlue: boolean;
}

export const PRIZE_RULES = [
  { level: "一等奖", matchRed: 6, matchBlue: true, amount: 5000000 },
  { level: "二等奖", matchRed: 6, matchBlue: false, amount: 100000 },
  { level: "三等奖", matchRed: 5, matchBlue: true, amount: 3000 },
  { level: "四等奖 (5红)", matchRed: 5, matchBlue: false, amount: 200 },
  { level: "四等奖 (4红+1蓝)", matchRed: 4, matchBlue: true, amount: 200 },
  { level: "五等奖 (4红)", matchRed: 4, matchBlue: false, amount: 10 },
  { level: "五等奖 (3红+1蓝)", matchRed: 3, matchBlue: true, amount: 10 },
  { level: "六等奖", matchRed: 2, matchBlue: true, amount: 5 },
  { level: "六等奖", matchRed: 1, matchBlue: true, amount: 5 },
  { level: "六等奖", matchRed: 0, matchBlue: true, amount: 5 },
];
