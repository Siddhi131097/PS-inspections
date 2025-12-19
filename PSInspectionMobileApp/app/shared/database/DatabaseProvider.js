import React from 'react';
import { DatabaseProvider as WatermelonDBProvider } from '@nozbe/watermelondb/react';
import { database } from './index';

// Ensure database is initialized
if (!database) {
  console.error('Database is not initialized. Check database/index.js');
  throw new Error('WatermelonDB database is not initialized');
}

export const DatabaseProvider = ({ children }) => {
  // Database should be initialized at module load time
  if (!database) {
    console.error('DatabaseProvider: database is not available');
    // Still render children to prevent app crash, but hooks will fail
    return <>{children}</>;
  }

  try {
    return (
      <WatermelonDBProvider database={database}>
        {children}
      </WatermelonDBProvider>
    );
  } catch (error) {
    console.error('DatabaseProvider error:', error);
    // Fallback: render children without provider
    return <>{children}</>;
  }
};

