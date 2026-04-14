import React from 'react';
import { motion } from 'motion/react';
import { ParkingSpot } from '../types';
import { Car, Zap, Accessibility, Gem, Lock, Construction, ParkingCircle } from 'lucide-react';

interface ParkingMapProps {
  spots: ParkingSpot[];
  selectedSpotId: string | null;
  onSpotClick: (id: string) => void;
  categoryStats?: Record<string, { available: number, total: number }>;
}

export const ParkingMap: React.FC<ParkingMapProps> = ({ spots, selectedSpotId, onSpotClick, categoryStats }) => {
  const getSpotPosition = (index: number) => {
    const row = Math.floor(index / 6);
    const col = index % 6;
    const x = 100 + col * 120;
    const y = row === 0 ? 100 : 400;
    return { x, y };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#006a6a';
      case 'occupied': return '#ba1a1a';
      case 'reserved': return '#006874';
      case 'maintenance': return '#707979';
      case 'ev-free': return '#ffffff';
      default: return '#006a6a';
    }
  };

  const getIcon = (spot: ParkingSpot) => {
    const size = 24;
    if (spot.status === 'maintenance') return <Construction size={size} />;
    if (spot.status === 'ev-free' || spot.category === 'ev-charging') return <Zap size={size} />;
    if (spot.category === 'disabled') return <Accessibility size={size} />;
    if (spot.category === 'premium') return <Gem size={size} />;
    if (spot.status === 'reserved') return <Lock size={size} />;
    if (spot.status === 'occupied') return <Car size={size} />;
    return <ParkingCircle size={size} />;
  };

  return (
    <div className="relative h-[600px] w-full overflow-hidden rounded-3xl bg-surface-container-low p-8 shadow-inner">
      <div className="absolute left-0 top-[220px] h-[160px] w-full bg-surface-container-high flex items-center justify-center">
        <div className="w-full border-t-2 border-dashed border-outline/20"></div>
        <div className="absolute font-black tracking-[2em] text-on-surface-variant opacity-10 select-none">
          MAIN DRIVEWAY - ONE WAY
        </div>
      </div>

      <svg className="h-full w-full" viewBox="0 0 800 600">
        {spots.map((spot, index) => {
          const { x, y } = getSpotPosition(index);
          const isSelected = selectedSpotId === spot.id;
          const color = getStatusColor(spot.status);
          const isSpecial = spot.status === 'maintenance' || spot.status === 'ev-free';
          
          return (
            <g 
              key={spot.id} 
              className="cursor-pointer group"
              onClick={() => onSpotClick(spot.id)}
            >
              <motion.rect
                x={x - 45}
                y={y - 70}
                width={90}
                height={140}
                rx={12}
                fill={isSelected ? `${color}22` : 'transparent'}
                stroke={isSelected ? color : 'transparent'}
                strokeWidth={3}
                initial={false}
                animate={{
                  fill: isSelected ? `${color}22` : 'transparent',
                  stroke: isSelected ? color : 'transparent',
                }}
              />

              <motion.rect
                x={x - 35}
                y={y - 60}
                width={70}
                height={120}
                rx={8}
                fill={color}
                stroke={isSpecial ? '#006a6a' : 'none'}
                strokeWidth={isSpecial ? 2 : 0}
                whileHover={{ scale: 1.05 }}
              />

              <text x={x} y={y - 40} textAnchor="middle" fill={isSpecial ? '#707979' : 'white'} className="text-[10px] font-bold select-none">
                {spot.label}
              </text>

              <foreignObject x={x - 12} y={y - 12} width={24} height={24}>
                <div className={`flex items-center justify-center ${isSpecial ? 'text-primary' : 'text-white'}`}>
                  {getIcon(spot)}
                </div>
              </foreignObject>

              <text x={x} y={y + 45} textAnchor="middle" fill={isSpecial ? '#707979' : 'white'} className="text-[8px] font-black uppercase select-none">
                {spot.status.replace('-', ' ')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
