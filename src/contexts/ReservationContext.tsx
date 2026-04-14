import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';
import { ParkingSpot, SpotStatus } from '../types';

interface ReservationContextType {
  reserving: boolean;
  cancelling: boolean;
  spots: ParkingSpot[];
  reservations: any[];
  refreshData: () => Promise<void>;
  assignReservation: (spot: ParkingSpot, userId?: string) => Promise<void>;
  cancelReservation: (spot: ParkingSpot, reservationId: string) => Promise<void>;
  updateSpotStatus: (spotId: string, newStatus: SpotStatus) => Promise<void>;
}

const ReservationContext = createContext<ReservationContextType | undefined>(undefined);

export const ReservationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin } = useAuth();
  const [reserving, setReserving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);

  const refreshData = async () => {
    try {
      const [spotsData, resData] = await Promise.all([
        api.spots.getAll(),
        user ? api.reservations.getAll() : Promise.resolve([])
      ]);
      setSpots(spotsData);
      setReservations(resData);
    } catch (e) {
      console.error("Failed to refresh data:", e);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [user]);

  const assignReservation = async (spot: ParkingSpot, userId?: string) => {
    if (!user) return;
    setReserving(true);
    try {
      // Create reservation
      await api.reservations.create(spot.id, userId);
      
      // Create fake transaction for the prototype
      await api.transactions.create({
        amount: spot.hourlyRate,
        description: `Reservation for Spot ${spot.label}`,
        type: 'payment',
        status: 'completed',
        userId: userId // Pass target userId if provided
      });

      await refreshData();
    } catch (error) {
      console.error("Failed to reserve spot:", error);
    } finally {
      setReserving(false);
    }
  };

  const cancelReservation = async (spot: ParkingSpot, reservationId: string) => {
    setCancelling(true);
    try {
      await api.reservations.cancel(reservationId);
      await refreshData();
    } catch (error) {
      console.error("Failed to cancel reservation:", error);
    } finally {
      setCancelling(false);
    }
  };

  const updateSpotStatus = async (spotId: string, newStatus: SpotStatus) => {
    if (user?.role === 'user') return;
    try {
      await api.spots.update(spotId, { status: newStatus });
      await refreshData();
    } catch (error) {
      console.error("Failed to update spot status:", error);
    }
  };

  return (
    <ReservationContext.Provider value={{ 
      reserving, 
      cancelling, 
      spots, 
      reservations, 
      refreshData, 
      assignReservation, 
      cancelReservation, 
      updateSpotStatus 
    }}>
      {children}
    </ReservationContext.Provider>
  );
};

export const useReservation = () => {
  const context = useContext(ReservationContext);
  if (context === undefined) {
    throw new Error('useReservation must be used within a ReservationProvider');
  }
  return context;
};
