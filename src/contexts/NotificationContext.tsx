import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';
import { Notification, Watch } from '../types';

interface NotificationContextType {
  notifications: Notification[];
  watches: Watch[];
  unreadCount: number;
  addWatch: (spotId?: string, category?: string) => Promise<void>;
  removeWatch: (watchId: string) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [watches, setWatches] = useState<Watch[]>([]);

  const refreshData = async () => {
    if (!user) return;
    try {
      const [notifs, watchData] = await Promise.all([
        api.notifications.getAll(),
        api.watches.getAll()
      ]);
      setNotifications(notifs);
      setWatches(watchData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const addWatch = async (spotId?: string, category?: string) => {
    await api.watches.create({ spotId, category });
    await refreshData();
  };

  const removeWatch = async (watchId: string) => {
    await api.watches.delete(watchId);
    await refreshData();
  };

  const markAsRead = async (notificationId: string) => {
    await api.notifications.markAsRead(notificationId);
    await refreshData();
  };

  const clearNotifications = async () => {
    const unread = notifications.filter(n => !n.read);
    for (const n of unread) {
      await api.notifications.markAsRead(n.id);
    }
    await refreshData();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      watches, 
      unreadCount, 
      addWatch, 
      removeWatch, 
      markAsRead,
      clearNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
