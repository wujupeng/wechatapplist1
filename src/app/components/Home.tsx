import { useState, useEffect } from "react";
import { Link } from "react-router";
import { lotteryStore } from "../store/lottery-store";
import { checkWinning } from "../utils/lottery";
import { LotteryTicket } from "../types";
import { Ticket, Trophy, ChevronRight, AlertCircle, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

export function Home() {
  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [stats, setStats] = useState({ total: 0, checked: 0, won: 0, totalPrize: 0 });

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = () => {
    const allTickets = lotteryStore.getTickets();
    setTickets(allTickets);
    
    const checked = allTickets.filter(t => t.checked).length;
    const won = allTickets.filter(t => t.prize).length;
    const totalPrize = allTickets.reduce((sum, t) => sum + (t.prize?.amount || 0), 0);
    
    setStats({
      total: allTickets.length,
      checked,
      won,
      totalPrize,
    });
  };

  const checkAllTickets = () => {
    const latestDraw = lotteryStore.getLatestDrawResult();
    const allTickets = lotteryStore.getTickets();
    
    allTickets.forEach(ticket => {
      if (!ticket.checked && ticket.drawDate === latestDraw.date) {
        const prize = checkWinning(ticket, latestDraw);
        lotteryStore.updateTicket(ticket.id, { checked: true, prize: prize || undefined });
      }
    });
    
    loadTickets();
  };

  const loadDemoTickets = () => {
    lotteryStore.loadDemoTickets();
    loadTickets();
  };

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-4">
            <div className="text-2xl">{stats.total}</div>
            <div className="text-sm opacity-90">已上传彩票</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-4">
            <div className="text-2xl">{stats.won}</div>
            <div className="text-sm opacity-90">中奖彩票</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 col-span-2">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm opacity-90">累计中奖金额</div>
              <div className="text-2xl">
                {stats.totalPrize >= 10000 
                  ? `¥${(stats.totalPrize / 10000).toFixed(1)}万` 
                  : `¥${stats.totalPrize}`}
              </div>
            </div>
            <Trophy className="size-12 opacity-20" />
          </CardContent>
        </Card>
      </div>

      {/* 操作按钮 */}
      <div className="grid grid-cols-3 gap-2">
        <Link to="/upload" className="flex-1">
          <Button className="w-full bg-red-600 hover:bg-red-700">
            <Ticket className="size-4 mr-2" />
            上传彩票
          </Button>
        </Link>
        
        <Button 
          onClick={checkAllTickets}
          variant="outline"
          className="w-full"
        >
          <AlertCircle className="size-4 mr-2" />
          一键核对
        </Button>

        <Button
          onClick={loadDemoTickets}
          variant="outline"
          className="w-full"
        >
          <Sparkles className="size-4 mr-2" />
          示例Demo
        </Button>
      </div>

      {/* 彩票列表 */}
      <div className="space-y-3">
        <h2 className="text-gray-700">我的彩票</h2>
        
        {tickets.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              <Ticket className="size-16 mx-auto mb-4 opacity-20" />
              <p>还没有上传彩票</p>
              <p className="text-sm">点击上方按钮上传您的彩票照片</p>
            </CardContent>
          </Card>
        ) : (
          tickets.map(ticket => (
            <Link key={ticket.id} to={`/ticket/${ticket.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <img 
                      src={ticket.imageUrl} 
                      alt="彩票" 
                      className="w-20 h-20 object-cover rounded"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm text-gray-500">
                          {ticket.uploadDate}
                        </span>
                        {ticket.checked && !ticket.prize && (
                          <Badge variant="outline" className="text-xs">未中奖</Badge>
                        )}
                        {ticket.prize && (
                          <Badge className="text-xs bg-red-600">
                            {ticket.prize.level}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <div className="flex gap-1">
                          {ticket.frontBalls.map((ball, i) => (
                            <span 
                              key={i}
                              className="w-6 h-6 flex items-center justify-center bg-blue-600 text-white rounded-full text-xs"
                            >
                              {ball}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-1">
                          {ticket.backBalls.map((ball, i) => (
                            <span 
                              key={i}
                              className="w-6 h-6 flex items-center justify-center bg-amber-500 text-white rounded-full text-xs"
                            >
                              {ball}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {ticket.prize && (
                        <div className="mt-2 text-red-600">
                          中奖金额: {ticket.prize.amount >= 10000 
                            ? `¥${(ticket.prize.amount / 10000).toFixed(1)}万` 
                            : `¥${ticket.prize.amount}`}
                        </div>
                      )}
                    </div>
                    
                    <ChevronRight className="size-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
