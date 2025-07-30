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
      <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-xl border-b border-slate-700 sticky top-0 z-50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20 py-2">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
                <img 
                  src={sttribeLogo} 
                  alt="STTRIBE Logo" 
                  className="h-10 md:h-16 w-auto drop-shadow-lg transition-all duration-300 group-hover:brightness-110"
                />
              </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex space-x-1">
              {navItems.map((item) => (
                <Link key={item.path} href={item.path}>
                  <div className={`px-3 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 whitespace-nowrap ${
                    location === item.path 
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25" 
                      : "text-slate-300 hover:text-white hover:bg-white/10"
                  }`}>
                    <i className={`${item.icon} text-sm`}></i>
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop User Menu */}
            <div className="hidden lg:flex items-center space-x-3">
              <button className="relative p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              </button>
              
              <UserProfileDropdown />
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex items-center space-x-2">
              <button className="relative p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-300 hover:text-white p-2"
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-700 bg-slate-900/98 backdrop-blur-md">
              <div className="px-4 py-4 space-y-2">
                {/* User Profile Section */}
                <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {user?.displayName || user?.email || 'User'}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        // Open profile dialog by triggering the dropdown
                        setTimeout(() => {
                          const trigger = document.querySelector('[data-user-profile-trigger]') as HTMLButtonElement;
                          trigger?.click();
                        }, 100);
                      }}
                      className="text-slate-300 hover:text-white hover:bg-slate-700 justify-start text-xs"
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
                      className="text-slate-300 hover:text-white hover:bg-red-500/20 justify-start text-xs"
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
                      className={`block px-4 py-3 rounded-lg text-base font-medium transition-all duration-300 ${
                        location === item.path 
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg" 
                          : "text-slate-300 hover:text-white hover:bg-slate-700/50"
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
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-700 z-40">
        <div className="grid grid-cols-5 h-16">
          {navItems.slice(0, 4).map((item) => (
            <Link key={item.path} href={item.path}>
              <div className={`flex flex-col items-center justify-center h-full transition-all duration-300 ${
                location === item.path 
                  ? "text-blue-400 bg-blue-500/10" 
                  : "text-slate-400 hover:text-white"
              }`}>
                <i className={`${item.icon} text-lg mb-1`}></i>
                <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
              </div>
            </Link>
          ))}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`flex flex-col items-center justify-center h-full transition-all duration-300 ${
              isMobileMenuOpen ? "text-blue-400 bg-blue-500/10" : "text-slate-400 hover:text-white"
            }`}
          >
            <Menu className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">More</span>
          </button>
        </div>
      </div>

      {/* Mobile Spacer */}
      <div className="lg:hidden h-16"></div>
    </>
  );
}