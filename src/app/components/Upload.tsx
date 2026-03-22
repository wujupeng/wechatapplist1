import { useRef, useState } from "react";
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
    frontBalls: number[];
    backBalls: number[];
  } | null>(null);
  const [drawDate, setDrawDate] = useState(new Date().toISOString().split("T")[0]);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognitionError, setRecognitionError] = useState("");
  const recognizingIdRef = useRef(0);

  const createEmptyNumbers = () => ({
    frontBalls: [0, 0, 0, 0, 0],
    backBalls: [0, 0],
  });

  const updateFrontBall = (index: number, value: string) => {
    if (!recognizedNumbers) return;
    const next = [...recognizedNumbers.frontBalls];
    next[index] = Number(value || 0);
    setRecognizedNumbers({ ...recognizedNumbers, frontBalls: next });
  };

  const updateBackBall = (index: number, value: string) => {
    if (!recognizedNumbers) return;
    const next = [...recognizedNumbers.backBalls];
    next[index] = Number(value || 0);
    setRecognizedNumbers({ ...recognizedNumbers, backBalls: next });
  };

  const recognizeTicket = async (dataUrl: string) => {
    const currentId = ++recognizingIdRef.current;
    setRecognizedNumbers(createEmptyNumbers());
    setRecognitionError("");
    setIsRecognizing(true);
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("识别超时")), 20000);
      });
      const numbers = await Promise.race([parseImageToTicket(dataUrl), timeoutPromise]);
      if (currentId !== recognizingIdRef.current) return;
      setRecognizedNumbers({
        frontBalls: numbers.frontBalls,
        backBalls: numbers.backBalls,
      });
    } catch {
      if (currentId !== recognizingIdRef.current) return;
      setRecognizedNumbers(createEmptyNumbers());
      setRecognitionError("自动识别失败或超时，请手动填写号码，或点击重新识别");
    } finally {
      if (currentId === recognizingIdRef.current) {
        setIsRecognizing(false);
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        setImagePreview(dataUrl);
        await recognizeTicket(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!imagePreview || !recognizedNumbers) return;
    const frontBalls = [...recognizedNumbers.frontBalls].sort((a, b) => a - b);
    const backBalls = [...recognizedNumbers.backBalls].sort((a, b) => a - b);
    const validFront = frontBalls.length === 5 && frontBalls.every(n => n >= 1 && n <= 35) && new Set(frontBalls).size === 5;
    const validBack = backBalls.length === 2 && backBalls.every(n => n >= 1 && n <= 12) && new Set(backBalls).size === 2;
    if (!validFront || !validBack) {
      window.alert("请填写有效号码：前区5个(1-35)且不重复，后区2个(1-12)且不重复");
      return;
    }
    
    const newTicket = {
      id: Date.now().toString(),
      imageUrl: imagePreview,
      uploadDate: new Date().toLocaleDateString("zh-CN"),
      frontBalls,
      backBalls,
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
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setImagePreview("");
                    setRecognizedNumbers(null);
                    setRecognitionError("");
                  }}
                  className="w-full"
                >
                  重新上传
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isRecognizing}
                  onClick={() => {
                    if (imagePreview) {
                      void recognizeTicket(imagePreview);
                    }
                  }}
                  className="w-full"
                >
                  {isRecognizing ? "识别中..." : "重新识别"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {recognizedNumbers && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-700">
              <Check className="size-5 mr-2" />
              {isRecognizing ? "识别中..." : "识别结果"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recognitionError && (
              <div className="text-sm text-red-600">{recognitionError}</div>
            )}
            <div>
              <Label className="text-gray-700">前区号码（1-35）</Label>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {recognizedNumbers.frontBalls.map((ball, i) => (
                  <Input
                    key={i}
                    type="number"
                    min={1}
                    max={35}
                    value={ball === 0 ? "" : ball}
                    onChange={(e) => updateFrontBall(i, e.target.value)}
                  />
                ))}
              </div>
            </div>
            <div>
              <Label className="text-gray-700">后区号码（1-12）</Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {recognizedNumbers.backBalls.map((ball, i) => (
                  <Input
                    key={i}
                    type="number"
                    min={1}
                    max={12}
                    value={ball === 0 ? "" : ball}
                    onChange={(e) => updateBackBall(i, e.target.value)}
                  />
                ))}
              </div>
            </div>
            <div>
              <Label className="text-gray-700">号码预览</Label>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex gap-1">
                  {recognizedNumbers.frontBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full"
                    >
                      {ball}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  {recognizedNumbers.backBalls.map((ball, i) => (
                    <span 
                      key={i}
                      className="w-10 h-10 flex items-center justify-center bg-amber-500 text-white rounded-full"
                    >
                      {ball}
                    </span>
                  ))}
                </div>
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
            <li>系统会自动识别超级大乐透号码（前区5+后区2）</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
