import React, { useState } from 'react';
import { 
  Search, 
  Database, 
  Plus, 
  ParkingCircle, 
  Zap, 
  LogOut,
  LayoutDashboard,
  CalendarCheck,
  History,
  BarChart3,
  Car,
  Settings,
  CreditCard
} from 'lucide-react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useSearch } from '../contexts/SearchContext';
import { useReservation } from '../contexts/ReservationContext';
import { NotificationCenter } from './NotificationCenter';
import { ReservationConfirmationModal } from './ReservationConfirmationModal';
import { ParkingSpot } from '../types';
import { api } from '../api';

export function Layout() {
  const { user, isAdmin, isEmployee, logout } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();
  const { spots, assignReservation, reserving, refreshData } = useReservation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNewReservationModalOpen, setIsNewReservationModalOpen] = useState(false);
  const [isNewSpotModalOpen, setIsNewSpotModalOpen] = useState(false);
  const [confirmingSpot, setConfirmingSpot] = useState<any | null>(null);
  const [newSpotData, setNewSpotData] = useState<Partial<ParkingSpot>>({
    label: '',
    category: 'standard',
    floor: 1,
    section: 'A',
    hourlyRate: 3.50,
    note: ''
  });

  const availableSpots = spots.filter(s => s.status === 'available' || s.status === 'ev-free');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { to: '/reservations', label: 'Reservations', icon: <CalendarCheck size={18} /> },
    { to: '/vehicles', label: 'My Vehicles', icon: <Car size={18} /> },
    { to: '/find?view=map', label: 'Find Parking', icon: <Search size={18} /> },
    { to: '/billing', label: 'Billing', icon: <CreditCard size={18} /> },
    { to: '/analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
    { to: '/history', label: 'History', icon: <History size={18} /> },
    { to: '/settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <div className="flex min-h-screen bg-surface font-sans text-on-surface">
      <main className="flex flex-1 flex-col">
        <header className="sticky top-0 z-40 flex flex-col bg-white/70 backdrop-blur-md shadow-sm">
          <div className="flex items-center justify-between px-8 py-4">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg">
                  <ParkingCircle size={24} />
                </div>
                <h1 className="text-2xl font-extrabold tracking-tighter text-primary uppercase font-headline">Parking Pro</h1>
              </Link>
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={16} />
                <input 
                  type="text" 
                  placeholder="Search by spot label..." 
                  className="w-full rounded-xl border-none bg-surface-container-high py-2 pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <NotificationCenter />
              {isEmployee && (
                <button 
                  onClick={() => setIsNewSpotModalOpen(true)}
                  className="rounded-full p-2 text-outline hover:bg-surface-container"
                  title="Add New Spot"
                >
                  <Plus size={20} />
                </button>
              )}
              {isAdmin && <Link to="/cms" className="rounded-full p-2 text-outline hover:bg-surface-container" title="CMS Management"><Database size={20} /></Link>}
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 overflow-hidden rounded-full border-2 border-primary-container">
                  <img src={`https://picsum.photos/seed/${user?.uid}/100/100`} alt="User" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <button onClick={handleLogout} className="text-outline hover:text-error transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center pb-4">
            <div className="flex gap-2 rounded-2xl bg-surface-container-low p-1.5 shadow-sm">
              {navItems.map((item) => (
                <Link 
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                    location.pathname === item.to 
                      ? 'bg-primary text-white shadow-md' 
                      : 'text-outline hover:bg-surface-container'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </header>
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
      
      <button 
        onClick={() => setIsNewReservationModalOpen(true)}
        className="fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-2xl transition-transform hover:scale-110 active:scale-95"
      >
        <Plus size={24} />
      </button>

      <ReservationConfirmationModal 
        spot={confirmingSpot}
        isOpen={!!confirmingSpot}
        onClose={() => setConfirmingSpot(null)}
        onConfirm={async () => {
          if (confirmingSpot) {
            await assignReservation(confirmingSpot);
            setConfirmingSpot(null);
            setIsNewReservationModalOpen(false);
          }
        }}
        loading={reserving}
      />

      {isNewReservationModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            onClick={() => setIsNewReservationModalOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl">
            <div className="bg-primary p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-black font-headline">Quick Reservation</h2>
                  <p className="mt-1 text-sm font-medium opacity-80">Select an available spot to book instantly</p>
                </div>
                <button onClick={() => setIsNewReservationModalOpen(false)} className="rounded-full bg-white/20 p-2 hover:bg-white/30 transition-colors">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto p-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {availableSpots.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => setConfirmingSpot(spot)}
                    disabled={reserving}
                    className="flex items-center gap-4 rounded-2xl border border-outline-variant/10 bg-surface-container-low p-4 text-left transition-all hover:bg-surface-container-high hover:shadow-md active:scale-95 disabled:opacity-50"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {spot.category === 'ev-charging' ? <Zap size={24} /> : <ParkingCircle size={24} />}
                    </div>
                    <div>
                      <p className="font-bold">Spot {spot.label}</p>
                      <p className="text-xs text-outline capitalize">{spot.category.replace('-', ' ')} • Floor {spot.floor}</p>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-sm font-black text-primary">${spot.hourlyRate}/hr</p>
                    </div>
                  </button>
                ))}
                {availableSpots.length === 0 && (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-outline font-medium">No spots currently available.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Spot Modal */}
      <AnimatePresence>
        {isNewSpotModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewSpotModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
            >
              <div className="bg-primary p-6 text-white">
                <h2 className="text-2xl font-black font-headline">Add New Parking Spot</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Label (e.g. A-101)</label>
                    <input 
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={newSpotData.label || ''}
                      onChange={e => setNewSpotData({ ...newSpotData, label: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Hourly Rate</label>
                    <input 
                      type="number"
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={newSpotData.hourlyRate || 0}
                      onChange={e => setNewSpotData({ ...newSpotData, hourlyRate: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Floor</label>
                    <input 
                      type="number"
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={newSpotData.floor || 1}
                      onChange={e => setNewSpotData({ ...newSpotData, floor: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Category</label>
                    <select 
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={newSpotData.category || 'standard'}
                      onChange={e => setNewSpotData({ ...newSpotData, category: e.target.value as any })}
                    >
                      <option value="standard">Standard</option>
                      <option value="ev-charging">EV Charging</option>
                      <option value="disabled">Disabled</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-outline mb-1">Section</label>
                  <input 
                    className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                    value={newSpotData.section || ''}
                    onChange={e => setNewSpotData({ ...newSpotData, section: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsNewSpotModalOpen(false)}
                    className="flex-1 rounded-xl bg-surface-container-high py-3 font-bold text-outline"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      const id = `spot_${Date.now()}`;
                      await api.spots.create({ ...newSpotData, id });
                      await refreshData();
                      setIsNewSpotModalOpen(false);
                      setNewSpotData({ label: '', category: 'standard', floor: 1, section: 'A', hourlyRate: 3.50, note: '' });
                    }}
                    className="flex-[2] rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-primary/20"
                  >
                    Create Spot
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
