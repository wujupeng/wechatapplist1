import { LotteryTicket, DrawResult } from "../types";

// 模拟数据存储
let tickets: LotteryTicket[] = [];
let drawResults: DrawResult[] = [
  {
    id: "1",
    date: "2026-03-21",
    period: "2026032",
    redBalls: [3, 8, 15, 22, 27, 31],
    blueBall: 12,
  },
  {
    id: "2",
    date: "2026-03-19",
    period: "2026031",
    redBalls: [5, 12, 18, 23, 28, 33],
    blueBall: 8,
  },
];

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
  
  getDrawResults: () => drawResults,
  
  getLatestDrawResult: () => drawResults[0],
};
