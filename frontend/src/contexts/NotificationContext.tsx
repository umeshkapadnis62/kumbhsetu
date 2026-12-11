import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSocket } from '../services/socket';
import { NotificationItem } from '../types';
import api from '../services/api';
import { useAuth } from './AuthContext';

interface ToastAlert {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ALERT' | 'SOS';
}

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  toasts: ToastAlert[];
  dismissToast: (id: string) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastAlert[]>([]);

  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/notifications');
      if (res.data?.success) {
        setNotifications(res.data.data.notifications || []);
        setUnreadCount(res.data.data.unreadCount || 0);
      }
    } catch (e) {
      console.error('Failed to load notifications', e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated]);

  // Socket.IO event listeners
  useEffect(() => {
    const socket = getSocket();

    const handleSosAlert = (data: any) => {
      const newToast: ToastAlert = {
        id: Math.random().toString(),
        title: `🚨 EMERGENCY SOS ALERT: ${data.caseId}`,
        message: `${data.category} reported at ${data.locationName || 'Nashik sector'} by ${data.userName || 'Pilgrim'}`,
        type: 'SOS',
      };
      setToasts((prev) => [newToast, ...prev.slice(0, 4)]);
    };

    const handleFamilyAlert = (data: any) => {
      const newToast: ToastAlert = {
        id: Math.random().toString(),
        title: `⚠️ FAMILY ALERT: ${data.title}`,
        message: `${data.memberName}: ${data.category} (Case: ${data.caseId})`,
        type: 'ALERT',
      };
      setToasts((prev) => [newToast, ...prev.slice(0, 4)]);
    };

    const handleAnnouncement = (data: any) => {
      const newToast: ToastAlert = {
        id: Math.random().toString(),
        title: `📢 BULLETIN: ${data.title}`,
        message: data.content,
        type: data.priority === 'CRITICAL' ? 'ALERT' : 'INFO',
      };
      setToasts((prev) => [newToast, ...prev.slice(0, 4)]);
    };

    socket.on('NEW_SOS_ALERT', handleSosAlert);
    socket.on('FAMILY_ALERT', handleFamilyAlert);
    socket.on('NEW_ANNOUNCEMENT', handleAnnouncement);

    return () => {
      socket.off('NEW_SOS_ALERT', handleSosAlert);
      socket.off('FAMILY_ALERT', handleFamilyAlert);
      socket.off('NEW_ANNOUNCEMENT', handleAnnouncement);
    };
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        toasts,
        dismissToast,
        markAsRead,
        markAllAsRead,
        fetchNotifications,
      }}
    >
      {children}

      {/* Floating Real-time Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-2xl border text-white transition-all transform animate-bounce-short ${
              toast.type === 'SOS'
                ? 'bg-red-600 border-red-700 ring-4 ring-red-400/30'
                : toast.type === 'ALERT'
                ? 'bg-amber-600 border-amber-700'
                : toast.type === 'SUCCESS'
                ? 'bg-emerald-600 border-emerald-700'
                : 'bg-navy-900 border-navy-700'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-bold text-sm tracking-wide">{toast.title}</h4>
                <p className="text-xs text-white/90 mt-1 line-clamp-2">{toast.message}</p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="ml-3 text-white/80 hover:text-white text-lg font-bold"
              >
                &times;
              </button>
            </div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};
