'use client';

import type { ReactNode } from 'react';
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Song, Worksheet } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const initialWorksheets: Worksheet[] = [
  {
    id: 'w1',
    name: 'Ibadah Minggu, 14 Juli 2024',
    songs: [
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
        }
    ],
  },
  {
    id: 'w2',
    name: 'Ibadah Jumat Agung',
    songs: [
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
        }
    ],
  },
];

const LS_KEY_WORKSHEETS = 'worshipflow_worksheets';

interface WorshipFlowContextType {
  worksheets: Worksheet[];
  createWorksheet: (name: string) => void;
  deleteWorksheet: (id: string) => void;
  updateWorksheetName: (id: string, name: string) => void;
  addSongToWorksheet: (song: Omit<Song, 'id'>, worksheetId: string) => void;
  updateSongInWorksheet: (song: Song, worksheetId: string) => void;
  removeSongFromWorksheet: (songId: string, worksheetId: string) => void;
  reorderSongInWorksheet: (
    songId: string,
    worksheetId: string,
    direction: 'up' | 'down'
  ) => void;
  getWorksheetById: (id: string) => Worksheet | undefined;
  getSongFromWorksheet: (songId: string, worksheetId: string) => Song | undefined;
  exportWorksheet: (worksheetId: string) => void;
}

const WorshipFlowContext = createContext<WorshipFlowContextType | undefined>(
  undefined
);

export const WorshipFlowProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [worksheets, setWorksheets] = useState<Worksheet[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedWorksheets = localStorage.getItem(LS_KEY_WORKSHEETS);

      if (storedWorksheets) {
        setWorksheets(JSON.parse(storedWorksheets));
      } else {
        setWorksheets(initialWorksheets);
      }
    } catch (error) {
        console.error("Gagal memuat dari localStorage", error);
        setWorksheets(initialWorksheets);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(LS_KEY_WORKSHEETS, JSON.stringify(worksheets));
    }
  }, [worksheets, isLoaded]);

  const createWorksheet = (name: string) => {
    if (!name.trim()) {
      toast({
        title: 'Error',
        description: 'Nama lembar kerja tidak boleh kosong.',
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
      title: 'Sukses',
      description: 'Lembar kerja dihapus.',
    });
   }
   
  const updateWorksheetName = (id: string, name: string) => {
    setWorksheets(prev => prev.map(w => w.id === id ? { ...w, name } : w));
    toast({
      title: 'Sukses',
      description: 'Nama lembar kerja diperbarui.',
    });
  }

  const addSongToWorksheet = (song: Omit<Song, 'id'>, worksheetId: string) => {
    const newSong = { ...song, id: Date.now().toString() };
    setWorksheets(prev => prev.map(w => {
        if (w.id === worksheetId) {
            return {...w, songs: [...w.songs, newSong]};
        }
        return w;
    }));
  };

  const updateSongInWorksheet = (updatedSong: Song, worksheetId: string) => {
    setWorksheets(prev => prev.map(w => {
      if (w.id === worksheetId) {
        return {
          ...w,
          songs: w.songs.map(s => s.id === updatedSong.id ? updatedSong : s)
        };
      }
      return w;
    }));
  };


  const removeSongFromWorksheet = (songId: string, worksheetId: string) => {
    setWorksheets((prev) =>
      prev.map((w) => {
        if (w.id === worksheetId) {
          const updatedSongs = w.songs.filter((s) => s.id !== songId);
          // If the deleted song was the selected one, select the next one or null
          return { ...w, songs: updatedSongs };
        }
        return w;
      })
    );
     toast({
      title: 'Sukses',
      description: 'Lagu dihapus dari lembar kerja.',
    });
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

  const getSongFromWorksheet = (songId: string, worksheetId: string) => {
    const worksheet = getWorksheetById(worksheetId);
    return worksheet?.songs.find(s => s.id === songId);
  }
  
  const exportWorksheet = (worksheetId: string) => {
    const worksheet = getWorksheetById(worksheetId);
    if (!worksheet) {
      toast({ title: 'Error', description: 'Lembar kerja tidak ditemukan.', variant: 'destructive'});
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
        worksheets,
        createWorksheet,
        deleteWorksheet,
        updateWorksheetName,
        addSongToWorksheet,
        updateSongInWorksheet,
        removeSongFromWorksheet,
        reorderSongInWorksheet,
        getWorksheetById,
        getSongFromWorksheet,
        exportWorksheet,
      }}
    >
      {isLoaded ? children : <div className="flex h-screen items-center justify-center"><p>Memuat...</p></div>}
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
