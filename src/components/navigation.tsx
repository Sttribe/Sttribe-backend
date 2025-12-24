import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "./ui/button";
import { Link, useLocation } from "wouter";
import { Menu, X, Bell, User, Settings, LogOut } from "lucide-react";
import { UserProfileDropdown } from "./user-profile-dropdown";
import sttribeLogo from "../attached_assets/2543_090525_Sttribe_HP-PNG-01.png";

export function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { path: "/", label: "Dashboard", icon: "fas fa-home" },
    { path: "/discover", label: "Discover", icon: "fas fa-compass" },
    { path: "/tribes", label: "My Tribes", icon: "fas fa-users" },
    { path: "/subscriptions", label: "Subscriptions", icon: "fas fa-tv" },
    { path: "/recharge", label: "Recharge & Bills", icon: "fas fa-bolt" },
    // { path: "/auto-pay", label: "Auto-Pay", icon: "fas fa-credit-card" },

  ];

  return (
    <>
      <nav className="bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 shadow-2xl border-b border-cyan-500/20 sticky top-0 z-50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20 py-2">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <img
                src={sttribeLogo}
                alt="STTRIBE Logo"
                className="h-10 md:h-16 w-auto drop-shadow-lg transition-all duration-300 group-hover:scale-105"
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex space-x-2">
              {navItems.map((item) => (
                <Link key={item.path} href={item.path}>
                  <div className={`px-4 py-3 rounded-xl transition-all duration-300 flex items-center space-x-2 whitespace-nowrap ${location === item.path
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/30"
                      : "text-slate-300 hover:text-white hover:bg-white/10 hover:border hover:border-white/10"
                    }`}>
                    <i className={`${item.icon} text-sm`}></i>
                    <span className="font-semibold text-sm">{item.label}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop User Menu */}
            <div className="hidden lg:flex items-center space-x-3">
              <button className="relative p-3 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 border border-transparent hover:border-cyan-500/30">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              <UserProfileDropdown />
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center space-x-2">
              <button className="relative p-3 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-300 border border-transparent hover:border-cyan-500/30">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-300 hover:text-white p-3 hover:bg-white/10 rounded-xl border border-transparent hover:border-cyan-500/30"
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden border-t border-cyan-500/20 bg-slate-900/95 backdrop-blur-lg">
              <div className="px-4 py-4 space-y-2">
                {/* User Profile Section */}
                <div className="mb-4 p-4 bg-slate-800/80 rounded-xl border border-cyan-500/20">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {user?.displayName || user?.email || 'User'}
                      </p>
                      <p className="text-xs text-cyan-300 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setTimeout(() => {
                          const trigger = document.querySelector('[data-user-profile-trigger]') as HTMLButtonElement;
                          trigger?.click();
                        }, 100);
                      }}
                      className="text-cyan-300 hover:text-white hover:bg-cyan-500/20 justify-start text-xs border border-cyan-500/20"
                    >
                      <Settings className="w-3 h-3 mr-2" />
                      Profile
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="text-red-300 hover:text-white hover:bg-red-500/20 justify-start text-xs border border-red-500/20"
                    >
                      <LogOut className="w-3 h-3 mr-2" />
                      Logout
                    </Button>
                  </div>
                </div>

                {/* Navigation Items */}
                {navItems.map((item) => (
                  <Link key={item.path} href={item.path}>
                    <div
                      className={`block px-4 py-4 rounded-xl text-base font-semibold transition-all duration-300 border ${location === item.path
                          ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg border-cyan-400/30"
                          : "text-slate-300 hover:text-white hover:bg-slate-700/50 border-slate-600/30 hover:border-cyan-500/30"
                        }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <div className="flex items-center space-x-3">
                        <i className={`${item.icon} text-lg`}></i>
                        <span>{item.label}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-cyan-500/20 z-40">
        <div className="grid grid-cols-5 h-16">
          {navItems.slice(0, 4).map((item) => (
            <Link key={item.path} href={item.path}>
              <div className={`flex flex-col items-center justify-center h-full transition-all duration-300 border-t-2 ${location === item.path
                  ? "text-cyan-300 border-cyan-400 bg-cyan-500/10"
                  : "text-slate-400 hover:text-cyan-300 border-transparent hover:border-cyan-500/50"
                }`}>
                <i className={`${item.icon} text-lg mb-1`}></i>
                <span className="text-xs font-semibold">{item.label.split(' ')[0]}</span>
              </div>
            </Link>
          ))}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`flex flex-col items-center justify-center h-full transition-all duration-300 border-t-2 ${isMobileMenuOpen ? "text-cyan-300 border-cyan-400 bg-cyan-500/10" : "text-slate-400 hover:text-cyan-300 border-transparent hover:border-cyan-500/50"
              }`}
          >
            <Menu className="w-5 h-5 mb-1" />
            <span className="text-xs font-semibold">More</span>
          </button>
        </div>
      </div>

      {/* Mobile Spacer */}
      <div className="lg:hidden h-16"></div>
    </>
  );
}