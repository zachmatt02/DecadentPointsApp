import React, { createContext, useContext, useEffect, useState } from 'react';

interface PointsContextType {
  points: number | null;
  updatePoints: (newVal: number) => Promise<void>;
}

const PointsContext = createContext<PointsContextType | undefined>(undefined);

/**
 * Web Points Provider using standard browser localStorage
 */
export function PointsProvider({ children }: { children: React.ReactNode }) {
  const [points, setPoints] = useState<number | null>(null);

  // Load points balance on mount from localStorage
  useEffect(() => {
    const stored = window.localStorage.getItem('points_balance');
    if (stored !== null) {
      let parsed = parseInt(stored, 10);
      if (parsed === 10) {
        parsed = 100;
        window.localStorage.setItem('points_balance', '100');
      }
      setPoints(parsed);
    } else {
      setPoints(100); // Default points balance
      window.localStorage.setItem('points_balance', '100');
    }
  }, []);

  const updatePoints = async (newVal: number) => {
    setPoints(newVal);
    window.localStorage.setItem('points_balance', newVal.toString());
  };

  return (
    <PointsContext.Provider value={{ points, updatePoints }}>
      {children}
    </PointsContext.Provider>
  );
}

export function usePoints() {
  const context = useContext(PointsContext);
  if (context === undefined) {
    throw new Error('usePoints must be used within a PointsProvider');
  }
  return context;
}
