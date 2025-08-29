'use client';

import type { ReactNode } from 'react';
import React, from 'react';
import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { Song, Worksheet, CaseType } from '@/lib/types';
import { toSentenceCase, toTitleCase } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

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
    {
    id: '3',
    number: 'NKB 3',
    title: 'Terpujilah Allah',
    lyrics: `Verse 1
Terpujilah Allah, hikmatNya besar
Begitu kasihNya 'tuk dunia cemar
Sehingga dib'rilah PutraNya Kudus
Mengangkat manusia serta menebus

Chorus
Pujilah, pujilah! Buatlah dunia
Bergemar, bergemar mendengar suaraNya
Dapatkanlah Allah demi PutraNya
B'ri puji padaNya sebab hikmatNya

Verse 2
Dan darah AnakNyalah yang menebus
Mereka yang yakin 'kan janji kudus
Dosanya betapapun juga keji
Dihapus olehNya, dibasuh bersih`,
  },
];

const initialWorksheets: Worksheet[] = [
  {
    id: 'w1',
    name: 'Ibadah Minggu, 14 Juli 2024',
    songs: [initialSongs[0], initialSongs[1]],
  },
  {
    id: 'w2',
    name: 'Ibadah Jumat Agung',
    songs: [initialSongs[2]],
  },
];

const LS_KEY_SONGS = 'worshipflow_songs';
const LS_KEY_WORKSHEETS = 'worshipflow_worksheets';

interface WorshipFlowContextType {
  songs: Song[];
  worksheets: Worksheet[];
  addSong: (song: Omit<Song, 'id'>, worksheetId?: string) => void;
  updateSong: (song: Song) => void;
  deleteSong: (songId: string) => void;
  createWorksheet: (name: string) => void;
  deleteWorksheet: (id: string) => void;
  addSongToWorksheet: (songId: string, worksheetId: string) => void;
  removeSongFromWorksheet: (songId: string, worksheetId: string) => void;
  reorderSongInWorksheet: (
    songId: string,
    worksheetId: string,
    direction: 'up' | 'down'
  ) => void;
  getWorksheetById: (id: string) => Worksheet | undefined;
  getSongById: (id: string) => Song | undefined;
  exportWorksheet: (worksheetId: string) => void;
}

const WorshipFlowContext = createContext<WorshipFlowContextType | undefined>(
  undefined
);

export const WorshipFlowProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [songs, setSongs] = useState<Song[]>([]);
  const [worksheets, setWorksheets] = useState<Worksheet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSongs = localStorage.getItem(LS_KEY_SONGS);
      const storedWorksheets = localStorage.getItem(LS_KEY_WORKSHEETS);

      if (storedSongs && storedWorksheets) {
        setSongs(JSON.parse(storedSongs));
        setWorksheets(JSON.parse(storedWorksheets));
      } else {
        // Initialize with default data if nothing is in local storage
        setSongs(initialSongs);
        setWorksheets(initialWorksheets);
      }
    } catch (error) {
        console.error("Failed to parse from localStorage", error);
        setSongs(initialSongs);
        setWorksheets(initialWorksheets);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(LS_KEY_SONGS, JSON.stringify(songs));
      localStorage.setItem(LS_KEY_WORKSHEETS, JSON.stringify(worksheets));
    }
  }, [songs, worksheets, isLoaded]);

  const addSong = (song: Omit<Song, 'id'>, worksheetId?: string) => {
    const newSong = { ...song, id: Date.now().toString() };
    const newSongs = [...songs, newSong];
    setSongs(newSongs);
    if (worksheetId) {
        addSongToWorksheet(newSong.id, worksheetId);
    }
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
  };
  
   const deleteWorksheet = (id: string) => {
    setWorksheets(prev => prev.filter(w => w.id !== id));
    toast({
      title: 'Success',
      description: 'Worksheet deleted.',
      variant: 'destructive',
    });
   }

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
          toast({ title: 'Success', description: 'Song added to worksheet.' });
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

  const getWorksheetById = (id: string) => {
    return worksheets.find(w => w.id === id);
  }

  const getSongById = (id: string) => {
    return songs.find(s => s.id === id);
  }
  
  const exportWorksheet = (worksheetId: string) => {
    const worksheet = getWorksheetById(worksheetId);
    if (!worksheet) {
      toast({ title: 'Error', description: 'Worksheet not found.', variant: 'destructive'});
      return;
    }

    const content = worksheet.songs
      .map((song) => {
        return `${song.number}\n${song.title}\n\n${song.lyrics}`;
      })
      .join('\n\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${worksheet.name}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <WorshipFlowContext.Provider
      value={{
        songs,
        worksheets,
        addSong,
        updateSong,
        deleteSong,
        createWorksheet,
        deleteWorksheet,
        addSongToWorksheet,
        removeSongFromWorksheet,
        reorderSongInWorksheet,
        getWorksheetById,
        getSongById,
        exportWorksheet,
      }}
    >
      {isLoaded ? children : <div className="flex h-screen items-center justify-center"><p>Loading...</p></div>}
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
