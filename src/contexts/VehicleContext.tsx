import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';
import { Vehicle } from '../types';

interface VehicleContextType {
  vehicles: Vehicle[];
  loading: boolean;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'userId'>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  setDefaultVehicle: (id: string) => Promise<void>;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export const VehicleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshVehicles = async () => {
    if (!user) {
      setVehicles([]);
      setLoading(false);
      return;
    }
    try {
      const data = await api.vehicles.getAll();
      setVehicles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshVehicles();
  }, [user]);

  const addVehicle = async (vehicleData: any) => {
    await api.vehicles.create(vehicleData);
    await refreshVehicles();
  };

  const deleteVehicle = async (id: string) => {
    await api.vehicles.delete(id);
    await refreshVehicles();
  };

  const setDefaultVehicle = async (id: string) => {
    await api.vehicles.setDefault(id);
    await refreshVehicles();
  };

  return (
    <VehicleContext.Provider value={{ vehicles, loading, addVehicle, deleteVehicle, setDefaultVehicle }}>
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicles = () => {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
};
