import { useState } from "react";
import { useNavigate } from "react-router";
import { lotteryStore } from "../store/lottery-store";
import { parseImageToTicket } from "../utils/lottery";
import { Camera, Image as ImageIcon, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export function Upload() {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState<string>("");
  const [recognizedNumbers, setRecognizedNumbers] = useState<{
    redBalls: number[];
    blueBall: number;
  } | null>(null);
  const [drawDate, setDrawDate] = useState(new Date().toISOString().split("T")[0]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImagePreview(dataUrl);
        
        // 模拟OCR识别
        setTimeout(() => {
          const numbers = parseImageToTicket(dataUrl);
          setRecognizedNumbers(numbers);
        }, 1000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!imagePreview || !recognizedNumbers) return;
    
    const newTicket = {
      id: Date.now().toString(),
      imageUrl: imagePreview,
      uploadDate: new Date().toLocaleDateString("zh-CN"),
      redBalls: recognizedNumbers.redBalls,
      blueBall: recognizedNumbers.blueBall,
      drawDate,
      checked: false,
    };
    
    lotteryStore.addTicket(newTicket);
    navigate("/");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>上传彩票照片</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!imagePreview ? (
            <div className="space-y-3">
              <Label 
                htmlFor="camera-input"
                className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <Camera className="size-12 text-gray-400 mb-2" />
                <span className="text-gray-600">拍照上传</span>
                <Input
                  id="camera-input"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </Label>
              
              <Label 
                htmlFor="file-input"
                className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <ImageIcon className="size-12 text-gray-400 mb-2" />
                <span className="text-gray-600">从相册选择</span>
                <Input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </Label>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <img 
                  src={imagePreview} 
                  alt="彩票照片" 
                  className="w-full rounded-lg shadow-md"
                />
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setImagePreview("");
                  setRecognizedNumbers(null);
                }}
                className="w-full"
              >
                重新上传
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {recognizedNumbers && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-700">
              <Check className="size-5 mr-2" />
              识别成功
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-700">识别到的号码</Label>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex gap-1">
                  {recognizedNumbers.redBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className="w-10 h-10 flex items-center justify-center bg-red-600 text-white rounded-full"
                    >
                      {ball}
                    </span>
                  ))}
                </div>
                <span 
                  className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full"
                >
                  {recognizedNumbers.blueBall}
                </span>
              </div>
            </div>
            
            <div>
              <Label htmlFor="draw-date">开奖日期</Label>
              <Input
                id="draw-date"
                type="date"
                value={drawDate}
                onChange={(e) => setDrawDate(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <Button 
              onClick={handleSubmit}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              保存彩票
            </Button>
          </CardContent>
        </Card>
      )}
      
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4 text-sm text-blue-800">
          <p className="mb-2">📸 拍照提示：</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>请确保光线充足，彩票号码清晰可见</li>
            <li>避免反光和阴影</li>
            <li>尽量将彩票放平拍摄</li>
            <li>系统会自动识别双色球彩票号码</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
