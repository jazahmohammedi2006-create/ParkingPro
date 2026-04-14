import React, { useState, useMemo, useEffect } from 'react';
import { 
  Car,
  Zap,
  Lock,
  Grid3X3,
  Layers,
  Filter,
  CheckCircle2,
  Wrench,
  Info,
  Bell,
  Accessibility,
  Gem,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useSearch } from '../contexts/SearchContext';
import { useReservation } from '../contexts/ReservationContext';
import { useNotifications } from '../contexts/NotificationContext';
import { ParkingSpot, SpotStatus, Stats } from '../types';
import { ParkingMap } from '../components/ParkingMap';
import { ReservationConfirmationModal } from '../components/ReservationConfirmationModal';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';

export function Dashboard() {
  const { user, isAdmin, isEmployee } = useAuth();
  const { searchQuery } = useSearch();
  const [searchParams] = useSearchParams();
  const { reserving, cancelling, spots, reservations, assignReservation, cancelReservation, updateSpotStatus, refreshData } = useReservation();
  const { addWatch, watches, removeWatch } = useNotifications();
  
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const isWatchingSelectedSpot = useMemo(() => {
    return watches.some(w => w.spotId === selectedSpotId && w.active);
  }, [watches, selectedSpotId]);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>(searchParams.get('view') === 'map' ? 'map' : 'grid');
  const [isEditingSpot, setIsEditingSpot] = useState(false);
  const [editingSpotData, setEditingSpotData] = useState<Partial<ParkingSpot>>({});
  
  const [isReservingForUser, setIsReservingForUser] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (isReservingForUser) {
      api.users.getAll().then(setAllUsers).catch(console.error);
    }
  }, [isReservingForUser]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(u => 
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email?.toLowerCase().includes(userSearch.toLowerCase())
    );
  }, [allUsers, userSearch]);

  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'map') setViewMode('map');
    else if (view === 'grid') setViewMode('grid');
  }, [searchParams]);

  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [confirmingSpot, setConfirmingSpot] = useState<ParkingSpot | null>(null);

  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const selectedSpot = useMemo(() => 
    spots.find(s => s.id === selectedSpotId) || null
  , [selectedSpotId, spots]);

  const currentReservation = useMemo(() => 
    reservations.find(r => r.id === selectedSpot?.currentReservationId) || null
  , [selectedSpot, reservations]);

  const filteredSpots = useMemo(() => {
    let result = spots;
    if (categoryFilter !== 'all') {
      result = result.filter(spot => spot.category === categoryFilter);
    }
    if (statusFilter !== 'all') {
      result = result.filter(spot => spot.status === statusFilter);
    }
    if (searchQuery) {
      result = result.filter(spot => 
        spot.label.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return result;
  }, [spots, searchQuery, categoryFilter, statusFilter]);

  const stats: Stats = useMemo(() => ({
    available: filteredSpots.filter(s => s.status === 'available' || s.status === 'ev-free').length,
    occupied: filteredSpots.filter(s => s.status === 'occupied').length,
    reserved: filteredSpots.filter(s => s.status === 'reserved').length,
    maintenance: filteredSpots.filter(s => s.status === 'maintenance').length,
  }), [filteredSpots]);

  const getStatusColor = (status: SpotStatus) => {
    switch (status) {
      case 'available': return 'bg-primary/10 text-primary';
      case 'occupied': return 'bg-error/10 text-error';
      case 'reserved': return 'bg-tertiary-container/10 text-tertiary-container';
      case 'maintenance': return 'bg-outline/10 text-outline';
      case 'ev-free': return 'bg-primary/10 text-primary border border-primary/20';
      default: return 'bg-surface-container';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available" value={stats.available} color="primary" icon={<CheckCircle2 size={48} />} />
        <StatCard label="Occupied" value={stats.occupied} color="error" icon={<Car size={48} />} />
        <StatCard label="Reserved" value={stats.reserved} color="tertiary" icon={<Lock size={48} />} />
        <StatCard label="Maintenance" value={stats.maintenance} color="outline" icon={<Wrench size={48} />} />
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-2 rounded-2xl bg-surface-container-low p-1.5 shadow-sm">
          <button onClick={() => setViewMode('grid')} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-md' : 'text-outline hover:bg-surface-container'}`}>
            <Grid3X3 size={18} /> Grid View
          </button>
          <button onClick={() => setViewMode('map')} className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${viewMode === 'map' ? 'bg-primary text-white shadow-md' : 'text-outline hover:bg-surface-container'}`}>
            <Layers size={18} /> Interactive Map
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-outline" />
            <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border-none bg-surface-container-low px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Categories</option>
              <option value="standard">Standard</option>
              <option value="ev-charging">EV Charging</option>
              <option value="disabled">Disabled</option>
              <option value="premium">Premium</option>
            </select>
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border-none bg-surface-container-low px-4 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="reserved">Reserved</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AnimatePresence mode="wait">
            {viewMode === 'grid' ? (
              <motion.div key="grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {filteredSpots.map((spot) => (
                  <SpotItem 
                    key={spot.id} 
                    spot={spot} 
                    isSelected={selectedSpotId === spot.id}
                    onClick={() => setSelectedSpotId(spot.id)}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div key="map" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="h-[600px] overflow-hidden rounded-[2.5rem] border border-outline-variant/10 bg-surface-container-low shadow-inner">
                <ParkingMap spots={filteredSpots} onSpotClick={(id) => setSelectedSpotId(id)} selectedSpotId={selectedSpotId} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <AnimatePresence mode="wait">
            {selectedSpot ? (
              <motion.div key={selectedSpot.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="overflow-hidden rounded-2xl border border-outline-variant/10 bg-surface-container-lowest shadow-xl">
                <div className="relative h-32 bg-primary-container">
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://picsum.photos/seed/parking/800/400')" }}></div>
                  <div className="absolute bottom-4 left-6">
                    <span className="rounded bg-white/20 px-2 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-md">Spot Selection</span>
                    <h3 className="mt-1 text-3xl font-black text-white">Spot {selectedSpot.label}</h3>
                  </div>
                </div>
                <div className="space-y-8 p-8">
                  <div className="grid grid-cols-2 gap-y-6">
                    <div><p className="text-[10px] font-bold tracking-widest text-outline uppercase">Floor Level</p><p className="text-lg font-bold">0{selectedSpot.floor}</p></div>
                    <div><p className="text-[10px] font-bold tracking-widest text-outline uppercase">Category</p><p className="flex items-center gap-1 text-lg font-bold text-primary capitalize">{selectedSpot.category.replace('-', ' ')}</p></div>
                    <div><p className="text-[10px] font-bold tracking-widest text-outline uppercase">Current Status</p><div className="mt-1"><span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${getStatusColor(selectedSpot.status)}`}>{selectedSpot.status.replace('-', ' ')}</span></div></div>
                    <div><p className="text-[10px] font-bold tracking-widest text-outline uppercase">Hourly Rate</p><p className="text-2xl font-black">${selectedSpot.hourlyRate.toFixed(2)}<span className="text-xs font-normal text-outline">/hr</span></p></div>
                  </div>
                  {selectedSpot.note && (
                    <div className="rounded-xl border border-primary/10 bg-surface-container-low p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Info size={20} /></div>
                        <div><h4 className="text-sm font-bold">Facility Note</h4><p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{selectedSpot.note}</p></div>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-3 pt-4">
                    {selectedSpot.status !== 'available' && selectedSpot.status !== 'ev-free' && (
                      <button 
                        onClick={() => {
                          const existingWatch = watches.find(w => w.spotId === selectedSpot.id);
                          if (existingWatch) {
                            removeWatch(existingWatch.id);
                          } else {
                            addWatch(selectedSpot.id);
                          }
                        }}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 py-3 font-bold transition-all active:scale-95 ${
                          watches.some(w => w.spotId === selectedSpot.id)
                            ? 'border-primary bg-primary text-white'
                            : 'border-primary/20 text-primary hover:bg-primary/5'
                        }`}
                      >
                        <Bell size={18} />
                        <span>{watches.some(w => w.spotId === selectedSpot.id) ? 'Watching Spot' : 'Watch this Spot'}</span>
                      </button>
                    )}
                    {selectedSpot.status === 'reserved' ? (
                      <>
                        {(isEmployee || user?.uid === currentReservation?.userId) && (
                          <div className="space-y-2">
                            {confirmingCancel ? (
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => setConfirmingCancel(false)}
                                  className="flex-1 rounded-xl bg-surface-container-high py-4 font-bold text-outline transition-all hover:bg-surface-container-highest active:scale-95"
                                >
                                  No, Keep
                                </button>
                                <button 
                                  onClick={async () => {
                                    if (currentReservation) {
                                      await cancelReservation(selectedSpot, currentReservation.id);
                                      setConfirmingCancel(false);
                                    }
                                  }}
                                  disabled={cancelling}
                                  className="flex-[2] rounded-xl bg-error py-4 font-bold text-white shadow-lg shadow-error/20 transition-all hover:bg-error/80 active:scale-95 disabled:opacity-50"
                                >
                                  {cancelling ? 'Processing...' : 'Yes, Cancel'}
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => setConfirmingCancel(true)}
                                disabled={cancelling}
                                className="w-full rounded-xl bg-error/10 text-error py-4 font-bold transition-all hover:bg-error hover:text-white active:scale-95 disabled:opacity-50"
                              >
                                Cancel Reservation
                              </button>
                            )}
                          </div>
                        )}
                        {isEmployee && (
                          <button 
                            onClick={() => updateSpotStatus(selectedSpot.id, 'occupied')}
                            className="w-full rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary/80 active:scale-95"
                          >
                            Mark as Occupied
                          </button>
                        )}
                        
                        {!isEmployee && user?.uid !== currentReservation?.userId && (
                          <button 
                            onClick={() => isWatchingSelectedSpot ? null : addWatch(selectedSpot.id)}
                            disabled={isWatchingSelectedSpot}
                            className={`w-full flex items-center justify-center gap-2 rounded-xl py-4 font-bold transition-all active:scale-95 ${
                              isWatchingSelectedSpot 
                                ? 'bg-surface-container-high text-outline cursor-default' 
                                : 'bg-tertiary-container text-on-tertiary-container hover:bg-tertiary-container/80'
                            }`}
                          >
                            <Bell size={20} />
                            {isWatchingSelectedSpot ? 'Alert Set' : 'Notify when Available'}
                          </button>
                        )}
                      </>
                    ) : selectedSpot.status === 'occupied' ? (
                      <div className="space-y-3">
                        {isEmployee ? (
                          <button 
                            onClick={() => updateSpotStatus(selectedSpot.id, 'available')}
                            className="w-full rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary/80 active:scale-95"
                          >
                            Mark as Available
                          </button>
                        ) : (
                          <button 
                            onClick={() => isWatchingSelectedSpot ? null : addWatch(selectedSpot.id)}
                            disabled={isWatchingSelectedSpot}
                            className={`w-full flex items-center justify-center gap-2 rounded-xl py-4 font-bold transition-all active:scale-95 ${
                              isWatchingSelectedSpot 
                                ? 'bg-surface-container-high text-outline cursor-default' 
                                : 'bg-tertiary-container text-on-tertiary-container hover:bg-tertiary-container/80'
                            }`}
                          >
                            <Bell size={20} />
                            {isWatchingSelectedSpot ? 'Alert Set' : 'Notify when Available'}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <button 
                          onClick={() => setConfirmingSpot(selectedSpot)}
                          disabled={reserving || (selectedSpot.status !== 'available' && selectedSpot.status !== 'ev-free')}
                          className="w-full rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-container active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {reserving ? 'Processing...' : 'Assign Reservation'}
                        </button>

                        {user?.role === 'employee' && (selectedSpot.status === 'available' || selectedSpot.status === 'ev-free') && (
                          <button 
                            onClick={() => setIsReservingForUser(true)}
                            className="w-full rounded-xl bg-tertiary-container py-4 font-bold text-on-tertiary-container shadow-lg transition-all active:scale-95"
                          >
                            Reserve for User
                          </button>
                        )}
                      </div>
                    )}
                    
                    {isEmployee && (
                      <div className="space-y-3">
                        <button 
                          onClick={() => updateSpotStatus(selectedSpot.id, selectedSpot.status === 'maintenance' ? 'available' : 'maintenance')}
                          className="w-full rounded-xl bg-surface-container-high py-4 font-bold text-on-surface-variant transition-all hover:bg-surface-container-highest active:scale-95"
                        >
                          {selectedSpot.status === 'maintenance' ? 'End Maintenance' : 'Mark for Maintenance'}
                        </button>
                        
                        <button 
                          onClick={() => {
                            setEditingSpotData(selectedSpot);
                            setIsEditingSpot(true);
                          }}
                          className="w-full rounded-xl border-2 border-outline-variant/20 py-4 font-bold text-outline transition-all hover:bg-surface-container active:scale-95"
                        >
                          Edit Spot Details
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            onClick={() => updateSpotStatus(selectedSpot.id, 'available')}
                            className="rounded-xl bg-primary/10 py-2 text-xs font-bold text-primary hover:bg-primary/20"
                          >
                            Set Available
                          </button>
                          <button 
                            onClick={() => updateSpotStatus(selectedSpot.id, 'occupied')}
                            className="rounded-xl bg-error/10 py-2 text-xs font-bold text-error hover:bg-error/20"
                          >
                            Set Occupied
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-outline/20 text-outline">Select a spot to view details</div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <ReservationConfirmationModal 
        spot={confirmingSpot}
        isOpen={!!confirmingSpot}
        onClose={() => setConfirmingSpot(null)}
        onConfirm={async () => {
          if (confirmingSpot) {
            await assignReservation(confirmingSpot);
            setConfirmingSpot(null);
          }
        }}
        loading={reserving}
      />

      {/* Spot Edit Modal */}
      <AnimatePresence>
        {isEditingSpot && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingSpot(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
            >
              <div className="bg-primary p-6 text-white">
                <h2 className="text-2xl font-black font-headline">Edit Spot Details</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Label</label>
                    <input 
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={editingSpotData.label || ''}
                      onChange={e => setEditingSpotData({ ...editingSpotData, label: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Hourly Rate</label>
                    <input 
                      type="number"
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={editingSpotData.hourlyRate || 0}
                      onChange={e => setEditingSpotData({ ...editingSpotData, hourlyRate: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Floor</label>
                    <input 
                      type="number"
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={editingSpotData.floor || 1}
                      onChange={e => setEditingSpotData({ ...editingSpotData, floor: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-outline mb-1">Category</label>
                    <select 
                      className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={editingSpotData.category || 'standard'}
                      onChange={e => setEditingSpotData({ ...editingSpotData, category: e.target.value as any })}
                    >
                      <option value="standard">Standard</option>
                      <option value="ev-charging">EV Charging</option>
                      <option value="disabled">Disabled</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-outline mb-1">Note</label>
                  <textarea 
                    className="w-full rounded-xl bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                    rows={3}
                    value={editingSpotData.note || ''}
                    onChange={e => setEditingSpotData({ ...editingSpotData, note: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsEditingSpot(false)}
                    className="flex-1 rounded-xl bg-surface-container-high py-3 font-bold text-outline"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      if (editingSpotData.id) {
                        await api.spots.update(editingSpotData.id, editingSpotData);
                        await refreshData();
                        setIsEditingSpot(false);
                      }
                    }}
                    className="flex-[2] rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-primary/20"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reserve for User Modal */}
      <AnimatePresence>
        {isReservingForUser && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsReservingForUser(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
            >
              <div className="bg-tertiary-container p-6 text-on-tertiary-container">
                <h2 className="text-2xl font-black font-headline">Reserve for User</h2>
                <p className="text-sm opacity-80">Select a user to create a reservation on their behalf</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" size={16} />
                  <input 
                    type="text"
                    placeholder="Search by name or email..."
                    className="w-full rounded-xl bg-surface-container-high py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-primary/20"
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                  />
                </div>
                
                <div className="max-h-60 overflow-y-auto space-y-2 rounded-xl border border-outline-variant/10 p-2">
                  {filteredUsers.map(u => (
                    <button
                      key={u.uid}
                      onClick={() => setSelectedUserId(u.uid)}
                      className={`w-full flex items-center justify-between rounded-lg p-3 text-left transition-all ${
                        selectedUserId === u.uid ? 'bg-primary text-white' : 'hover:bg-surface-container'
                      }`}
                    >
                      <div>
                        <p className="font-bold">{u.name}</p>
                        <p className="text-xs opacity-70">{u.email}</p>
                      </div>
                      {selectedUserId === u.uid && <CheckCircle2 size={16} />}
                    </button>
                  ))}
                  {filteredUsers.length === 0 && (
                    <p className="py-8 text-center text-sm text-outline">No users found</p>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsReservingForUser(false)}
                    className="flex-1 rounded-xl bg-surface-container-high py-3 font-bold text-outline"
                  >
                    Cancel
                  </button>
                  <button 
                    disabled={!selectedUserId || reserving}
                    onClick={async () => {
                      if (selectedUserId && selectedSpot) {
                        await assignReservation(selectedSpot, selectedUserId);
                        setIsReservingForUser(false);
                        setSelectedUserId(null);
                        setUserSearch('');
                      }
                    }}
                    className="flex-[2] rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-primary/20 disabled:opacity-50"
                  >
                    {reserving ? 'Processing...' : 'Create Reservation'}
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

function StatCard({ label, value, color, icon }: { label: string, value: number, color: string, icon: React.ReactNode }) {
  const borderColors: Record<string, string> = { primary: 'border-primary', error: 'border-error', tertiary: 'border-tertiary-container', outline: 'border-outline' };
  const textColors: Record<string, string> = { primary: 'text-primary', error: 'text-error', tertiary: 'text-tertiary-container', outline: 'text-outline' };
  const bgColors: Record<string, string> = { primary: 'text-primary/5', error: 'text-error/5', tertiary: 'text-tertiary-container/5', outline: 'text-outline/5' };
  return (
    <div className={`relative overflow-hidden rounded-xl border-l-4 bg-surface-container-lowest p-6 shadow-sm ${borderColors[color]}`}>
      <div className="relative z-10">
        <p className="text-xs font-bold tracking-tighter text-outline uppercase">{label}</p>
        <p className={`mt-1 text-3xl font-black ${textColors[color]}`}>{value}</p>
      </div>
      <div className={`absolute -bottom-2 -right-2 ${bgColors[color]}`}>{icon}</div>
    </div>
  );
}

const SpotItem: React.FC<{ 
  spot: ParkingSpot, 
  isSelected: boolean, 
  onClick: () => void
}> = ({ spot, isSelected, onClick }) => {
  const getBgColor = (status: SpotStatus) => {
    switch (status) {
      case 'available': return 'bg-primary';
      case 'occupied': return 'bg-error';
      case 'reserved': return 'bg-tertiary-container';
      case 'maintenance': return 'bg-outline/20 border-2 border-outline/30 text-outline';
      case 'ev-free': return 'bg-surface-container-lowest border-2 border-primary text-primary';
      default: return 'bg-primary';
    }
  };
  const getIcon = (spot: ParkingSpot) => {
    if (spot.status === 'maintenance') return <Wrench size={32} />;
    if (spot.status === 'ev-free' || spot.category === 'ev-charging') return <Zap size={32} />;
    if (spot.category === 'disabled') return <Accessibility size={32} />;
    if (spot.category === 'premium') return <Gem size={32} />;
    if (spot.status === 'reserved') return <Lock size={32} />;
    if (spot.status === 'occupied') return <Car size={32} />;
    return <ParkingCircle size={32} />;
  };
  const isSpecial = spot.status === 'maintenance' || spot.status === 'ev-free';
  const textColor = isSpecial ? '' : 'text-white';
  const ringColor = spot.status === 'occupied' ? 'hover:ring-error/20' : spot.status === 'reserved' ? 'hover:ring-tertiary-container/20' : 'hover:ring-primary/20';
  return (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }} onClick={onClick} className={`group flex aspect-[3/4] cursor-pointer flex-col items-center justify-between rounded-lg p-3 transition-all hover:ring-4 ${getBgColor(spot.status)} ${textColor} ${ringColor} ${isSelected ? 'ring-4 ring-primary/40' : ''}`}>
      <span className={`text-[10px] font-bold ${isSpecial ? 'text-outline' : 'opacity-80'}`}>{spot.label}</span>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center justify-center">{getIcon(spot)}</div>
      </div>
      <span className="text-[10px] font-black uppercase">{spot.status.replace('-', ' ')}</span>
    </motion.div>
  );
}

function ParkingCircle({ size }: { size: number }) {
  return <Car size={size} />;
}
