import { LotteryTicket, DrawResult } from "../types";
import { checkWinning } from "../utils/lottery";

// 模拟数据存储
let tickets: LotteryTicket[] = [];
let drawResults: DrawResult[] = [
  {
    id: "1",
    date: "2026-03-21",
    period: "2026029",
    frontBalls: [3, 5, 17, 33, 35],
    backBalls: [5, 7],
  },
  {
    id: "2",
    date: "2026-03-18",
    period: "2026028",
    frontBalls: [15, 27, 29, 30, 34],
    backBalls: [1, 10],
  },
];

function createDemoImage(label: string, frontBalls: number[], backBalls: number[]) {
  const frontText = frontBalls.map(n => n.toString().padStart(2, "0")).join(" ");
  const backText = backBalls.map(n => n.toString().padStart(2, "0")).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><rect width="100%" height="100%" fill="#f8fafc"/><rect x="20" y="20" width="600" height="200" rx="16" fill="#ffffff" stroke="#cbd5e1"/><text x="40" y="80" font-size="30" font-family="Arial" fill="#0f172a">${label}</text><text x="40" y="138" font-size="34" font-family="monospace" fill="#2563eb">${frontText}</text><text x="370" y="138" font-size="34" font-family="monospace" fill="#f59e0b">+ ${backText}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const lotteryStore = {
  getTickets: () => tickets,
  
  addTicket: (ticket: LotteryTicket) => {
    tickets = [ticket, ...tickets];
  },
  
  getTicketById: (id: string) => {
    return tickets.find(t => t.id === id);
  },
  
  updateTicket: (id: string, updates: Partial<LotteryTicket>) => {
    tickets = tickets.map(t => 
      t.id === id ? { ...t, ...updates } : t
    );
  },
  
  deleteTicket: (id: string) => {
    tickets = tickets.filter(t => t.id !== id);
  },

  loadDemoTickets: () => {
    const latestDraw = drawResults[0];
    const demoSource = [
      { frontBalls: [3, 5, 17, 33, 35], backBalls: [5, 7], label: "Demo-一等奖样例" },
      { frontBalls: [3, 5, 17, 33, 35], backBalls: [5, 9], label: "Demo-二等奖样例" },
      { frontBalls: [3, 5, 17, 33, 31], backBalls: [5, 7], label: "Demo-三等奖样例" },
      { frontBalls: [1, 9, 14, 25, 32], backBalls: [2, 11], label: "Demo-未中奖样例" },
    ];
    tickets = demoSource.map((item, index) => {
      const prize = checkWinning(
        {
          id: `demo-${index + 1}`,
          imageUrl: "",
          uploadDate: new Date().toLocaleDateString("zh-CN"),
          frontBalls: item.frontBalls,
          backBalls: item.backBalls,
          drawDate: latestDraw.date,
          checked: true,
        },
        latestDraw,
      );
      return {
        id: `demo-${Date.now()}-${index + 1}`,
        imageUrl: createDemoImage(item.label, item.frontBalls, item.backBalls),
        uploadDate: new Date().toLocaleDateString("zh-CN"),
        frontBalls: item.frontBalls,
        backBalls: item.backBalls,
        drawDate: latestDraw.date,
        checked: true,
        prize: prize || undefined,
      };
    });
  },
  
  getDrawResults: () => drawResults,
  
  getLatestDrawResult: () => drawResults[0],
};
