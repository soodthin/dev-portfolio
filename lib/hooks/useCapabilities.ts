'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from '@/lib/hooks/useMediaQuery';

export interface DeviceCapabilities {
  isCoarsePointer: boolean;
  saveData: boolean;
  prefersReducedMotion: boolean;
}

interface NetworkInformationLike {
  saveData?: boolean;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function getNetworkConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') {
    return undefined;
  }
  return (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
}

function subscribeSaveData(callback: () => void): () => void {
  const conn = getNetworkConnection();
  conn?.addEventListener?.('change', callback);
  return () => {
    conn?.removeEventListener?.('change', callback);
  };
}

function getSaveData(): boolean {
  return Boolean(getNetworkConnection()?.saveData);
}

const getFalseServerSnapshot = (): boolean => false;

function useSaveData(): boolean {
  return useSyncExternalStore(subscribeSaveData, getSaveData, getFalseServerSnapshot);
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const isCoarsePointer = useMediaQuery('(hover: none) and (pointer: coarse)');
  const saveData = useSaveData();
  const prefersReducedMotion = usePrefersReducedMotion();

  return useMemo(
    () => ({
      isCoarsePointer,
      saveData,
      prefersReducedMotion,
    }),
    [isCoarsePointer, saveData, prefersReducedMotion]
  );
}
