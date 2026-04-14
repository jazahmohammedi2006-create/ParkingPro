import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Bell, Shield, Globe, Moon, LogOut, ChevronRight, Mail, Phone, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SettingItem = ({ icon, label, description, rightElement, onClick }: any) => (
    <div 
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-2xl bg-surface-container-low p-4 transition-all ${onClick ? 'cursor-pointer hover:bg-surface-container-high active:scale-[0.98]' : ''}`}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="text-left">
          <p className="font-bold">{label}</p>
          <p className="text-xs text-outline">{description}</p>
        </div>
      </div>
      {rightElement || <ChevronRight size={20} className="text-outline" />}
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12">
      <div>
        <h1 className="text-4xl font-black tracking-tighter font-headline">Settings</h1>
        <p className="text-outline font-medium">Personalize your experience and manage your account</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-outline px-2">Account Profile</h2>
        <div className="rounded-[2.5rem] bg-surface-container-low p-8 border border-outline-variant/10">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative">
              <div className="h-24 w-24 overflow-hidden rounded-full bg-primary/10 flex items-center justify-center text-primary text-3xl font-black">
                {user?.email?.[0].toUpperCase()}
              </div>
              <button className="absolute bottom-0 right-0 rounded-full bg-primary p-2 text-white shadow-lg">
                <Camera size={16} />
              </button>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-2xl font-black">{user?.name || 'User'}</h3>
              <p className="text-outline font-medium">{user?.email}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-black uppercase text-primary">
                  {user?.role || 'User'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-outline px-2">Preferences</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SettingItem 
            icon={<Bell size={20} />} 
            label="Notifications" 
            description="Manage push and email alerts"
            rightElement={
              <button 
                onClick={(e) => { e.stopPropagation(); setNotifications(!notifications); }}
                className={`relative h-6 w-11 rounded-full transition-colors ${notifications ? 'bg-primary' : 'bg-outline-variant'}`}
              >
                <div className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${notifications ? 'left-6' : 'left-1'}`} />
              </button>
            }
          />
          <SettingItem 
            icon={<Moon size={20} />} 
            label="Dark Mode" 
            description="Switch to dark interface"
            rightElement={
              <button 
                onClick={(e) => { e.stopPropagation(); setDarkMode(!darkMode); }}
                className={`relative h-6 w-11 rounded-full transition-colors ${darkMode ? 'bg-primary' : 'bg-outline-variant'}`}
              >
                <div className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${darkMode ? 'left-6' : 'left-1'}`} />
              </button>
            }
          />
          <SettingItem icon={<Globe size={20} />} label="Language" description="English (US)" />
          <SettingItem icon={<Shield size={20} />} label="Privacy" description="Manage your data and visibility" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-outline px-2">Security</h2>
        <div className="space-y-3">
          <SettingItem icon={<Mail size={20} />} label="Email Address" description={user?.email} />
          <SettingItem icon={<Phone size={20} />} label="Phone Number" description="Not verified" />
        </div>
      </section>

      <section className="pt-8">
        <button 
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-error/20 p-4 font-bold text-error transition-all hover:bg-error/5 active:scale-[0.98]"
        >
          <LogOut size={20} /> Sign Out of Account
        </button>
      </section>
    </div>
  );
}
