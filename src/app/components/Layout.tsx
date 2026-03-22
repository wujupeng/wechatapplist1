import { Outlet, Link, useLocation } from "react-router";
import { Home, Upload, Trophy, Ticket } from "lucide-react";

export function Layout() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-orange-50 pb-20">
      <header className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-4 shadow-lg">
        <h1 className="text-center">彩票管家</h1>
      </header>
      
      <main className="container mx-auto p-4 max-w-md">
        <Outlet />
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="container mx-auto max-w-md">
          <div className="grid grid-cols-3 gap-1">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center py-3 transition-colors ${
                isActive("/") && location.pathname === "/"
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              <Home className="size-6 mb-1" />
              <span className="text-xs">我的彩票</span>
            </Link>
            
            <Link
              to="/upload"
              className={`flex flex-col items-center justify-center py-3 transition-colors ${
                isActive("/upload")
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              <Upload className="size-6 mb-1" />
              <span className="text-xs">上传彩票</span>
            </Link>
            
            <Link
              to="/draw-results"
              className={`flex flex-col items-center justify-center py-3 transition-colors ${
                isActive("/draw-results")
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              <Trophy className="size-6 mb-1" />
              <span className="text-xs">开奖号码</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}
