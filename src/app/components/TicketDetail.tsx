import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { lotteryStore } from "../store/lottery-store";
import { checkWinning } from "../utils/lottery";
import { LotteryTicket } from "../types";
import { ArrowLeft, Trash2, CheckCircle2, XCircle, Trophy, Calendar } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";

export function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<LotteryTicket | null>(null);

  useEffect(() => {
    if (id) {
      const foundTicket = lotteryStore.getTicketById(id);
      setTicket(foundTicket || null);
    }
  }, [id]);

  const handleCheck = () => {
    if (!ticket || !id) return;
    
    const latestDraw = lotteryStore.getLatestDrawResult();
    const prize = checkWinning(ticket, latestDraw);
    
    lotteryStore.updateTicket(id, { checked: true, prize: prize || undefined });
    
    const updatedTicket = lotteryStore.getTicketById(id);
    setTicket(updatedTicket || null);
  };

  const handleDelete = () => {
    if (id) {
      lotteryStore.deleteTicket(id);
      navigate("/");
    }
  };

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">彩票不存在</p>
        <Link to="/">
          <Button className="mt-4">返回首页</Button>
        </Link>
      </div>
    );
  }

  const latestDraw = lotteryStore.getLatestDrawResult();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="size-4 mr-1" />
          返回
        </Button>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-red-600">
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>删除彩票</AlertDialogTitle>
              <AlertDialogDescription>
                确定要删除这张彩票吗？此操作无法撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-red-600">
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <img 
            src={ticket.imageUrl} 
            alt="彩票" 
            className="w-full rounded-lg shadow-md"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>彩票信息</span>
            {ticket.checked && (
              ticket.prize ? (
                <Badge className="bg-red-600">
                  <Trophy className="size-3 mr-1" />
                  {ticket.prize.level}
                </Badge>
              ) : (
                <Badge variant="outline">未中奖</Badge>
              )
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-sm text-gray-500 mb-2">购买号码</div>
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {ticket.frontBalls.map((ball, i) => (
                  <span 
                    key={i}
                    className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full shadow-md"
                  >
                    {ball}
                  </span>
                ))}
              </div>
              <div className="flex gap-1">
                {ticket.backBalls.map((ball, i) => (
                  <span 
                    key={i}
                    className="w-10 h-10 flex items-center justify-center bg-amber-500 text-white rounded-full shadow-md"
                  >
                    {ball}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-500">上传日期</div>
              <div>{ticket.uploadDate}</div>
            </div>
            <div>
              <div className="text-gray-500">开奖日期</div>
              <div>{ticket.drawDate}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {ticket.checked && latestDraw && (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center text-amber-800">
              <Calendar className="size-5 mr-2" />
              开奖号码对比
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm text-gray-600 mb-2">
                第{latestDraw.period}期开奖号码
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {latestDraw.frontBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className={`w-10 h-10 flex items-center justify-center rounded-full shadow-md ${
                        ticket.frontBalls.includes(ball)
                          ? "bg-blue-600 text-white ring-2 ring-yellow-400"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {ball}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  {latestDraw.backBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className={`w-10 h-10 flex items-center justify-center rounded-full shadow-md ${
                        ticket.backBalls.includes(ball)
                          ? "bg-amber-500 text-white ring-2 ring-yellow-400"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {ball}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {ticket.prize ? (
              <div className="bg-white rounded-lg p-4 border-2 border-red-500">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="size-6 text-green-600" />
                  <span className="text-lg">恭喜中奖！</span>
                </div>
                <div className="text-sm text-gray-600 mb-1">
                  匹配: {ticket.prize.matchedFront}个前区 + {ticket.prize.matchedBack}个后区
                </div>
                <div className="text-red-600 text-xl">
                  {ticket.prize.level} - 
                  {ticket.prize.amount >= 10000 
                    ? ` ¥${(ticket.prize.amount / 10000).toFixed(1)}万元` 
                    : ` ¥${ticket.prize.amount}元`}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg p-4 border-2 border-gray-300">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="size-6 text-gray-400" />
                  <span className="text-lg text-gray-600">未中奖</span>
                </div>
                <div className="text-sm text-gray-500">
                  本期未中奖，继续加油！
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!ticket.checked && (
        <Button 
          onClick={handleCheck}
          className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
          size="lg"
        >
          <CheckCircle2 className="size-5 mr-2" />
          立即核对
        </Button>
      )}
    </div>
  );
}
