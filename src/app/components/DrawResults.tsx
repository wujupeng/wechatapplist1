import { useState, useEffect } from "react";
import { lotteryStore } from "../store/lottery-store";
import { DrawResult } from "../types";
import { Trophy, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";

export function DrawResults() {
  const [drawResults, setDrawResults] = useState<DrawResult[]>([]);

  useEffect(() => {
    const results = lotteryStore.getDrawResults();
    setDrawResults(results);
  }, []);

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="size-8" />
            <div>
              <h2 className="text-xl">超级大乐透开奖结果</h2>
              <p className="text-sm opacity-90">每周一、三、六开奖</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {drawResults.map((result, index) => (
          <Card key={result.id} className={index === 0 ? "border-red-300 shadow-md" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  <span>{result.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">第{result.period}期</span>
                  {index === 0 && (
                    <Badge className="bg-red-600">最新</Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {result.frontBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full shadow-md"
                    >
                      {ball}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  {result.backBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className="w-10 h-10 flex items-center justify-center bg-amber-500 text-white rounded-full shadow-md"
                    >
                      {ball}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-amber-50 border-amber-200">
        <CardHeader>
          <CardTitle className="text-base text-amber-800">中奖规则说明</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-amber-900 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-red-600">一等奖</div>
              <div className="text-xs">5前+2后</div>
              <div className="text-xs text-gray-600">浮动奖</div>
            </div>
            <div>
              <div className="text-red-600">二等奖</div>
              <div className="text-xs">5前+1后</div>
              <div className="text-xs text-gray-600">浮动奖</div>
            </div>
            <div>
              <div className="text-orange-600">三等奖</div>
              <div className="text-xs">5前+0后 或 4前+2后</div>
              <div className="text-xs text-gray-600">¥5000</div>
            </div>
            <div>
              <div className="text-orange-600">四等奖</div>
              <div className="text-xs">4前+1后</div>
              <div className="text-xs text-gray-600">¥300</div>
            </div>
            <div>
              <div className="text-amber-600">五等奖</div>
              <div className="text-xs">4前+0后 或 3前+2后</div>
              <div className="text-xs text-gray-600">¥150</div>
            </div>
            <div>
              <div className="text-amber-600">六等奖</div>
              <div className="text-xs">3前+1后 或 2前+2后</div>
              <div className="text-xs text-gray-600">¥15</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
