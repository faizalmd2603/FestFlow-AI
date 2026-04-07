import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Calendar, LayoutDashboard, MessageSquare, PenTool, Send, TrendingUp, Wallet } from "lucide-react";
import { cn } from "../../lib/utils";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Events", href: "/events", icon: Calendar },
  { name: "AI Mentor", href: "/ai/mentor", icon: MessageSquare },
  { name: "AI Content Studio", href: "/ai/content", icon: PenTool },
  { name: "Smart Invites", href: "/ai/invites", icon: Send },
  { name: "Promo Strategy", href: "/ai/promotion", icon: TrendingUp },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="hidden border-r border-slate-200 bg-slate-50/50 lg:block w-64 flex-shrink-0 h-screen sticky top-0">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b border-slate-200 px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <Calendar className="h-6 w-6" />
            <span>FestFlow AI Pro</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-4">
          <nav className="grid items-start px-4 text-sm font-medium gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href || (item.href !== "/" && location.pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all hover:text-indigo-600",
                    isActive ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 mt-auto border-t border-slate-200">
          <div className="bg-indigo-600 text-white p-4 rounded-xl shadow-sm">
            <h4 className="font-semibold text-sm mb-1">Hackathon MVP</h4>
            <p className="text-xs text-indigo-100">Powered by Gemini API</p>
          </div>
        </div>
      </div>
    </div>
  );
}
