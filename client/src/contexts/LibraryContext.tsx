import React, { createContext, useContext, useState, useCallback } from 'react';
import { Work, ReadingState } from '@/lib/types';
import { selectFolder, recognizeWorks } from '@/lib/fileSystem';

interface LibraryContextType {
  works: Work[];
  selectedWork: Work | null;
  readingStates: Map<string, ReadingState>;
  isLoading: boolean;
  error: string | null;
  selectFolderAndLoadWorks: () => Promise<void>;
  selectWork: (workId: string) => void;
  updateReadingState: (workId: string, state: Partial<ReadingState>) => void;
  getReadingState: (workId: string) => ReadingState | undefined;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [works, setWorks] = useState<Work[]>([]);
  const [selectedWork, setSelectedWork] = useState<Work | null>(null);
  const [readingStates, setReadingStates] = useState<Map<string, ReadingState>>(
    new Map()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFolderAndLoadWorks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const folderHandle = await selectFolder();
      if (!folderHandle) {
        return;
      }

      const recognizedWorks = await recognizeWorks(folderHandle);
      setWorks(recognizedWorks);

      // Load reading states from localStorage
      const savedStates = new Map<string, ReadingState>();
      recognizedWorks.forEach((work) => {
        const saved = localStorage.getItem(`reading-state-${work.id}`);
        if (saved) {
          try {
            savedStates.set(work.id, JSON.parse(saved));
          } catch (e) {
            console.error('Failed to parse saved reading state:', e);
          }
        }
      });
      setReadingStates(savedStates);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Error loading works:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selectWork = useCallback((workId: string) => {
    const work = works.find((w) => w.id === workId);
    if (work) {
      setSelectedWork(work);
    }
  }, [works]);

  const updateReadingState = useCallback(
    (workId: string, state: Partial<ReadingState>) => {
      setReadingStates((prev) => {
        const current = prev.get(workId) || {
          workId,
          currentPage: 0,
          lastReadDate: Date.now(),
          fontSize: 16,
          lineHeight: 1.6,
          theme: 'light',
        };

        const updated = {
          ...current,
          ...state,
          lastReadDate: Date.now(),
        };

        const newMap = new Map(prev);
        newMap.set(workId, updated);

        // Save to localStorage
        localStorage.setItem(`reading-state-${workId}`, JSON.stringify(updated));

        return newMap;
      });
    },
    []
  );

  const getReadingState = useCallback(
    (workId: string) => {
      return readingStates.get(workId);
    },
    [readingStates]
  );

  return (
    <LibraryContext.Provider
      value={{
        works,
        selectedWork,
        readingStates,
        isLoading,
        error,
        selectFolderAndLoadWorks,
        selectWork,
        updateReadingState,
        getReadingState,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return context;
}
