'use client';

import type { ReactNode } from 'react';
import React, { createContext, useContext, useState, useMemo } from 'react';
import type { Song, Worksheet, CaseType } from '@/lib/types';
import { toSentenceCase, toTitleCase } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Dummy data for initial state
const initialSongs: Song[] = [
  {
    id: '1',
    number: 'KJ 13:1',
    title: 'Allah Bapa, Tuhan',
    lyrics: `Verse 1
Allah Bapa, Tuhan, dimuliakanlah nama-Mu!
Allah Bapa, Tuhan, dimuliakanlah nama-Mu!
Langit bumi ciptaan-Mu, kamipun anak-anak-Mu.
Datanglah dengan kasih-Mu!`,
  },
  {
    id: '2',
    number: 'KJ 44',
    title: 'Megah Mulia Tuhanku',
    lyrics: `Verse 1
Megah mulia Tuhanku, bila kupandang alamku,
karya besar tanganMu;
bintang, guruh, angkasaraya, tanda kebesaranMu.

Chorus
Maka jiwaku pun memujiMu: "Sungguh besar Kau, Allahku!"
Maka jiwaku pun memujiMu: "Sungguh besar Kau, Allahku!"`,
  },
];

const initialWorksheets: Worksheet[] = [
  {
    id: 'w1',
    name: 'Lagu Minggu Pagi',
    songs: [initialSongs[0]],
  },
];

interface WorshipFlowContextType {
  songs: Song[];
  worksheets: Worksheet[];
  activeWorksheetId: string | null;
  selectedSongId: string | null;
  addSong: (song: Omit<Song, 'id'>) => void;
  updateSong: (song: Song) => void;
  deleteSong: (songId: string) => void;
  createWorksheet: (name: string) => void;
  setActiveWorksheetId: (id: string | null) => void;
  setSelectedSongId: (id: string | null) => void;
  addSongToWorksheet: (songId: string, worksheetId: string) => void;
  removeSongFromWorksheet: (songId: string, worksheetId: string) => void;
  reorderSongInWorksheet: (
    songId: string,
    worksheetId: string,
    direction: 'up' | 'down'
  ) => void;
  transformLyrics: (
    songId: string,
    worksheetId: string,
    caseType: CaseType
  ) => void;
  transformAllLyricsInWorksheet: (
    worksheetId: string,
    caseType: CaseType
  ) => void;
  getTransformedLyrics: (song: Song, caseType: CaseType) => string;
  activeWorksheet: Worksheet | null;
  selectedSong: Song | null;
}

const WorshipFlowContext = createContext<WorshipFlowContextType | undefined>(
  undefined
);

export const WorshipFlowProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [songs, setSongs] = useState<Song[]>(initialSongs);
  const [worksheets, setWorksheets] = useState<Worksheet[]>(initialWorksheets);
  const [activeWorksheetId, setActiveWorksheetId] = useState<string | null>(
    initialWorksheets[0]?.id || null
  );
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);

  const addSong = (song: Omit<Song, 'id'>) => {
    const newSong = { ...song, id: Date.now().toString() };
    setSongs((prev) => [...prev, newSong]);
    toast({ title: 'Success', description: 'Song added successfully.' });
  };

  const updateSong = (updatedSong: Song) => {
    setSongs((prev) =>
      prev.map((s) => (s.id === updatedSong.id ? updatedSong : s))
    );
    setWorksheets((prev) =>
      prev.map((w) => ({
        ...w,
        songs: w.songs.map((s) => (s.id === updatedSong.id ? updatedSong : s)),
      }))
    );
    toast({ title: 'Success', description: 'Song updated successfully.' });
  };

  const deleteSong = (songId: string) => {
    setSongs((prev) => prev.filter((s) => s.id !== songId));
    setWorksheets((prev) =>
      prev.map((w) => ({ ...w, songs: w.songs.filter((s) => s.id !== songId) }))
    );
    toast({
      title: 'Success',
      description: 'Song deleted from the library.',
      variant: 'destructive',
    });
  };

  const createWorksheet = (name: string) => {
    if (!name.trim()) {
      toast({
        title: 'Error',
        description: 'Worksheet name cannot be empty.',
        variant: 'destructive',
      });
      return;
    }
    const newWorksheet = { id: Date.now().toString(), name, songs: [] };
    setWorksheets((prev) => [...prev, newWorksheet]);
    setActiveWorksheetId(newWorksheet.id);
  };

  const addSongToWorksheet = (songId: string, worksheetId: string) => {
    const songToAdd = songs.find((s) => s.id === songId);
    if (!songToAdd) return;
    setWorksheets((prev) =>
      prev.map((w) => {
        if (w.id === worksheetId) {
          if (w.songs.some((s) => s.id === songId)) {
            toast({
              title: 'Info',
              description: 'Song is already in the worksheet.',
            });
            return w;
          }
          return { ...w, songs: [...w.songs, songToAdd] };
        }
        return w;
      })
    );
  };

  const removeSongFromWorksheet = (songId: string, worksheetId: string) => {
    setWorksheets((prev) =>
      prev.map((w) => {
        if (w.id === worksheetId) {
          return { ...w, songs: w.songs.filter((s) => s.id !== songId) };
        }
        return w;
      })
    );
    if (selectedSongId === songId) {
      setSelectedSongId(null);
    }
  };

  const reorderSongInWorksheet = (
    songId: string,
    worksheetId: string,
    direction: 'up' | 'down'
  ) => {
    setWorksheets((prev) =>
      prev.map((w) => {
        if (w.id === worksheetId) {
          const index = w.songs.findIndex((s) => s.id === songId);
          if (index === -1) return w;

          const newSongs = [...w.songs];
          const [song] = newSongs.splice(index, 1);
          const newIndex = direction === 'up' ? index - 1 : index + 1;

          if (newIndex >= 0 && newIndex <= newSongs.length) {
            newSongs.splice(newIndex, 0, song);
            return { ...w, songs: newSongs };
          }
        }
        return w;
      })
    );
  };

  const getTransformedLyrics = (song: Song, caseType: CaseType): string => {
    switch (caseType) {
      case 'uppercase':
        return song.lyrics.toUpperCase();
      case 'titlecase':
        return toTitleCase(song.lyrics);
      case 'sentencecase':
        return toSentenceCase(song.lyrics);
      case 'original':
      default:
        return song.lyrics;
    }
  };

  const transformLyrics = (
    songId: string,
    worksheetId: string,
    caseType: CaseType
  ) => {
    // This is a dummy function as we are not persisting the transformation.
    // The actual transformation happens in getTransformedLyrics.
    // This function is here to represent the action.
  };

  const transformAllLyricsInWorksheet = (
    worksheetId: string,
    caseType: CaseType
  ) => {
    // This is a dummy function as well.
  };
  
  const activeWorksheet = useMemo(() => {
    return worksheets.find((w) => w.id === activeWorksheetId) || null
  }, [worksheets, activeWorksheetId]);

  const selectedSong = useMemo(() => {
    return activeWorksheet?.songs.find((s) => s.id === selectedSongId) || null
  }, [activeWorksheet, selectedSongId]);


  return (
    <WorshipFlowContext.Provider
      value={{
        songs,
        worksheets,
        activeWorksheetId,
        selectedSongId,
        addSong,
        updateSong,
        deleteSong,
        createWorksheet,
        setActiveWorksheetId,
        setSelectedSongId,
        addSongToWorksheet,
        removeSongFromWorksheet,
        reorderSongInWorksheet,
        transformLyrics,
        transformAllLyricsInWorksheet,
        getTransformedLyrics,
        activeWorksheet,
        selectedSong
      }}
    >
      {children}
    </WorshipFlowContext.Provider>
  );
};

export const useWorshipFlow = () => {
  const context = useContext(WorshipFlowContext);
  if (context === undefined) {
    throw new Error('useWorshipFlow must be used within a WorshipFlowProvider');
  }
  return context;
};
