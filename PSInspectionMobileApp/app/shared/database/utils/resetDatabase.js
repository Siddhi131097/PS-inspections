import { database } from '../index';

export const clearWatermelonData = async () => {
  try {
    await database.write(async () => {
      await database.unsafeResetDatabase();
    });
  } catch (error) {
    console.error('[WatermelonDB] Failed to reset database on logout:', error);
  }
};

export default clearWatermelonData;

