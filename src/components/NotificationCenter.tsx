import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Info, Zap } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';
import { motion, AnimatePresence } from 'motion/react';

export function NotificationCenter() {
  const { notifications, unreadCount, markAsRead, clearNotifications } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-full p-2 text-outline hover:bg-surface-container transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 z-50"
          >
            <div className="flex items-center justify-between border-b border-outline-variant/10 p-4">
              <h3 className="font-bold">Notifications</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={clearNotifications}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 rounded-full bg-surface-container p-4 text-outline">
                    <Bell size={32} />
                  </div>
                  <p className="text-sm font-medium text-outline">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/5">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id}
                      className={`group relative flex gap-4 p-4 transition-colors hover:bg-surface-container-low ${!notification.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        notification.type === 'watch_alert' ? 'bg-primary/10 text-primary' : 'bg-surface-container text-outline'
                      }`}>
                        {notification.type === 'watch_alert' ? <Zap size={18} /> : <Info size={18} />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-bold leading-tight ${!notification.read ? 'text-on-surface' : 'text-outline'}`}>
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <button 
                              onClick={() => markAsRead(notification.id)}
                              className="rounded-full p-1 text-primary opacity-0 transition-opacity group-hover:opacity-100 hover:bg-primary/10"
                            >
                              <Check size={14} />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-outline leading-relaxed">
                          {notification.message}
                        </p>
                        <p className="text-[10px] text-outline font-medium">
                          {notification.createdAt ? new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="border-t border-outline-variant/10 p-3 text-center">
                <button className="text-xs font-bold text-outline hover:text-on-surface">
                  View all activity
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
