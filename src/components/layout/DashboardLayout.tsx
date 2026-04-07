import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { useAppStore } from "../../lib/store";
import { Button } from "../ui/Button";
import { Sparkles } from "lucide-react";

export function DashboardLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { state, signIn } = useAppStore();

  return (
    <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 font-sans">
      <Sidebar />
      {/* Mobile sidebar placeholder - in a real app we'd use a Drawer/Sheet component */}
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        <TopNav onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            {state.isAuthReady ? (
              state.user ? (
                <Outlet />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                  <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome to FestFlow AI Pro</h1>
                  <p className="text-slate-500 max-w-md mb-8">
                    Your AI-powered event operations dashboard. Please sign in to manage your events, track budgets, and get AI-driven insights.
                  </p>
                  <Button size="lg" onClick={signIn} className="px-8">
                    Sign in with Google
                  </Button>
                </div>
              )
            ) : (
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
