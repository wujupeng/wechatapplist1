import { LotteryTicket, DrawResult } from "../types";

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
