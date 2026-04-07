import React from "react";
import { User, Bell, Menu, LogOut } from "lucide-react";
import { Button } from "../ui/Button";
import { useAppStore } from "../../lib/store";

export function TopNav({ onMenuClick }: { onMenuClick: () => void }) {
  const { state, signIn, signOut } = useAppStore();
  const { user } = state;

  return (
    <header className="flex h-14 items-center gap-4 border-b border-slate-200 bg-white px-6 lg:h-[60px] sticky top-0 z-10">
      <Button variant="ghost" size="sm" className="lg:hidden -ml-2" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle navigation menu</span>
      </Button>
      <div className="w-full flex-1">
        {/* Search or breadcrumbs could go here */}
      </div>
      <Button variant="ghost" size="sm" className="rounded-full w-8 h-8 p-0">
        <Bell className="h-4 w-4" />
        <span className="sr-only">Toggle notifications</span>
      </Button>
      {user ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || "User"} className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                <User className="h-4 w-4 text-slate-600" />
              </div>
            )}
            <span className="text-sm font-medium hidden md:block">{user.displayName || user.email}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} title="Sign Out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Button variant="primary" size="sm" onClick={signIn}>
          Sign In
        </Button>
      )}
    </header>
  );
}
