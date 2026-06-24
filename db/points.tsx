import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface PointsContextType {
  points: number | null;
  updatePoints: (newVal: number) => Promise<void>;
}

const PointsContext = createContext<PointsContextType | undefined>(undefined);

/**
 * Native SQLite DB Initialization
 */
async function initializeDatabase(db: SQLiteDatabase) {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS points_balance (
        id INTEGER PRIMARY KEY NOT NULL,
        points INTEGER DEFAULT 100
      );
    `);
    await db.runAsync(
      'INSERT OR IGNORE INTO points_balance (id, points) VALUES (1, 100);'
    );
    // Automatically migrate old default value of 10 to the new default of 100
    await db.runAsync(
      'UPDATE points_balance SET points = 100 WHERE id = 1 AND points = 10;'
    );
  } catch (error) {
    console.error("Failed to initialize SQLite database:", error);
  }
}

/**
 * Content wrapper to gain access to active SQLite context
 */
function PointsProviderContent({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [points, setPoints] = useState<number | null>(null);

  // Load points balance on mount
  useEffect(() => {
    async function loadPoints() {
      try {
        const result = await db.getFirstAsync<{ points: number }>(
          'SELECT points FROM points_balance WHERE id = 1;'
        );
        if (result) {
          setPoints(result.points);
        }
      } catch (error) {
        console.error("Error reading points balance from SQLite:", error);
      }
    }
    loadPoints();
  }, [db]);

  const updatePoints = async (newVal: number) => {
    setPoints(newVal);
    try {
      await db.runAsync('UPDATE points_balance SET points = ? WHERE id = 1;', newVal);
    } catch (error) {
      console.error("Error updating points in SQLite:", error);
    }
  };

  return (
    <PointsContext.Provider value={{ points, updatePoints }}>
      {children}
    </PointsContext.Provider>
  );
}

/**
 * Native Points Provider component using SQLite
 */
export function PointsProvider({ children }: { children: React.ReactNode }) {
  return (
    <SQLiteProvider databaseName="points.db" onInit={initializeDatabase}>
      <PointsProviderContent>{children}</PointsProviderContent>
    </SQLiteProvider>
  );
}

export function usePoints() {
  const context = useContext(PointsContext);
  if (context === undefined) {
    throw new Error('usePoints must be used within a PointsProvider');
  }
  return context;
}
