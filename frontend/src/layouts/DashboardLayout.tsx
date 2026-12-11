import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  Shield,
  AlertOctagon,
  FileText,
  Search,
  Compass,
  Bell,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  ShieldAlert,
  ChevronRight,
  LifeBuoy,
  UserCheck,
  Building,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { EmergencySosModal } from '../components/common/EmergencySosModal';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  if (!user) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Authenticating session... <Link to="/login" className="underline font-bold">Click here to login</Link>
      </div>
    );
  }

  // Navigation Links tailored to Role
  const getNavItems = () => {
    switch (user.role) {
      case 'SUPER_ADMIN':
        return [
          { label: 'Executive Analytics', path: '/dashboard/super-admin', icon: LayoutDashboard },
          { label: 'Department View', path: '/dashboard/department', icon: Building },
          { label: 'Field Patrol View', path: '/dashboard/officer', icon: Shield },
          { label: 'Facilities Map', path: '/map', icon: Compass },
        ];
      case 'DEPARTMENT_ADMIN':
        return [
          { label: 'Department Command', path: '/dashboard/department', icon: Building },
          { label: 'Facilities Map', path: '/map', icon: Compass },
        ];
      case 'SECURITY_OFFICER':
      case 'VOLUNTEER':
        return [
          { label: 'Field Patrol Tasks', path: '/dashboard/officer', icon: Shield },
          { label: 'Facilities Map', path: '/map', icon: Compass },
        ];
      case 'FAMILY_HEAD':
        return [
          { label: 'Family Head Portal', path: '/dashboard/family-head', icon: Users },
          { label: 'Individual Visitor View', path: '/dashboard/visitor', icon: LayoutDashboard },
          { label: 'Facilities Map', path: '/map', icon: Compass },
          { label: 'Safety Guidelines', path: '/safety-guide', icon: LifeBuoy },
        ];
      case 'VISITOR':
      default:
        return [
          { label: 'My Visitor Portal', path: '/dashboard/visitor', icon: LayoutDashboard },
          { label: 'Facilities Map', path: '/map', icon: Compass },
          { label: 'Safety Guidelines', path: '/safety-guide', icon: LifeBuoy },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white shrink-0 border-r border-slate-800">
        {/* Brand */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black text-lg flex items-center justify-center">
              🕉
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                Kumbh<span className="text-orange-500">Setu</span>
              </span>
            </div>
          </Link>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-3 bg-slate-800/80 rounded-2xl border border-slate-700/80">
          <div className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">
            {user.role.replace('_', ' ')}
          </div>
          <div className="font-bold text-sm text-white truncate">{user.fullName}</div>
          <div className="text-xs text-slate-400 font-mono truncate">{user.phone}</div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1 py-2 text-xs font-semibold">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between p-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-orange-600 text-white font-extrabold shadow-md shadow-orange-600/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-orange-400" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </Link>
            );
          })}
        </nav>

        {/* SOS Button inside Sidebar */}
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setSosModalOpen(true)}
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all animate-pulse"
          >
            <ShieldAlert className="w-4 h-4" />
            TRIGGER EMERGENCY SOS
          </button>
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <Link to="/" className="hover:text-white">
            Homepage
          </Link>
          <button onClick={logout} className="hover:text-red-400 flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 text-slate-700 rounded-lg hover:bg-slate-100"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
              {user.role === 'SUPER_ADMIN'
                ? 'Central Supervision & Analytics Command'
                : user.role === 'DEPARTMENT_ADMIN'
                ? 'Department Management Operations'
                : user.role === 'SECURITY_OFFICER' || user.role === 'VOLUNTEER'
                ? 'Field Safety Officer Dashboard'
                : user.role === 'FAMILY_HEAD'
                ? 'Family Head Management Portal'
                : 'Individual Pilgrim Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick SOS on topbar */}
            <button
              onClick={() => setSosModalOpen(true)}
              className="px-3 py-1.5 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 flex items-center gap-1 shadow-sm"
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SOS</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-orange-600 text-white rounded-full text-[9px] font-black flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 text-xs z-50 animate-fadeIn">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-900">Notifications ({unreadCount})</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2 py-2">
                    {notifications.length === 0 ? (
                      <div className="text-center text-slate-400 py-4">No notifications</div>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                            !n.isRead ? 'bg-orange-50/60 border-orange-200' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="font-bold text-slate-900 line-clamp-1">{n.title}</div>
                          <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User pill */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center">
                {user.fullName.charAt(0)}
              </div>
              <div className="text-left text-xs">
                <div className="font-bold text-slate-900 leading-tight">{user.fullName.split(' ')[0]}</div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">{user.role.split('_')[0]}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {sidebarOpen && (
          <div className="md:hidden bg-slate-900 text-white p-4 space-y-2 text-xs font-semibold">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className="block p-2.5 rounded-xl hover:bg-slate-800 text-slate-200"
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setSidebarOpen(false);
                logout();
              }}
              className="w-full text-left p-2.5 rounded-xl text-red-400 hover:bg-slate-800"
            >
              Sign Out
            </button>
          </div>
        )}

        {/* Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
    </div>
  );
};
