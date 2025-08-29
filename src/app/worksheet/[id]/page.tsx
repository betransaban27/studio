'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorshipFlow } from '@/context/worship-flow-context';
import type { Song } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { PreviewPanel } from '@/components/app/preview-panel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export default function WorksheetPage() {
  const router = useRouter();
  const params = useParams();
  const {
    getWorksheetById,
    removeSongFromWorksheet,
    reorderSongInWorksheet,
    exportWorksheet,
    updateWorksheetName,
  } = useWorshipFlow();

  const worksheetId = params.id as string;
  const worksheet = getWorksheetById(worksheetId);

  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [worksheetName, setWorksheetName] = useState(worksheet?.name || '');

  useEffect(() => {
    if (worksheet) {
      setWorksheetName(worksheet.name);
      if (worksheet.songs.length > 0 && !selectedSong) {
        setSelectedSong(worksheet.songs[0]);
      } else if (worksheet.songs.length === 0) {
        setSelectedSong(null);
      }
    }
  }, [worksheet, selectedSong]);
  
  if (!worksheet) {
    return <div className="p-4">Lembar kerja tidak ditemukan.</div>;
  }
  
  const handleSelectSong = (song: Song) => {
      setSelectedSong(song)
  }

  const handleUpdateWorksheetName = () => {
    if (worksheetName.trim()) {
      updateWorksheetName(worksheetId, worksheetName);
      setIsEditNameOpen(false);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-2 md:px-4">
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft />
            </Button>
            <div className='flex-1 flex items-center gap-2'>
                <h1 className="font-headline text-lg font-semibold truncate">{worksheet.name}</h1>
                 <Button variant="ghost" size="icon" onClick={() => setIsEditNameOpen(true)}>
                    <Pencil className="h-4 w-4" />
                </Button>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <Button
                onClick={() => exportWorksheet(worksheetId)}
                variant="outline"
                size="sm"
                disabled={worksheet.songs.length === 0}
            >
                <Download className="mr-2 h-4 w-4" />
                Ekspor
            </Button>
        </div>
      </header>
      <main className="flex flex-1 flex-col overflow-hidden p-4">
        <Card className="flex flex-1 flex-col md:flex-row overflow-hidden">
            {/* Kolom Kiri: Preview dan Tambah Lagu */}
            <div className="flex flex-[3] flex-col p-4">
                <div className='flex flex-col flex-1'>
                    <Card className="flex flex-col bg-card/50 flex-1">
                        <CardHeader className='py-4'>
                            <CardTitle className="font-headline text-lg font-semibold text-card-foreground">
                            {selectedSong?.title || "Pratinjau Slide"}
                            </CardTitle>
                        </CardHeader>
                        <PreviewPanel song={selectedSong}/>
                    </Card>
                    <div className='pt-4'>
                        <Button className='w-full' onClick={() => router.push(`/song/add?worksheetId=${worksheetId}`)}>
                            <Plus className="mr-2 h-4 w-4" /> Tambah Lagu
                        </Button>
                    </div>
                </div>
            </div>

            {/* Kolom Kanan: Daftar Lagu */}
            <div className="flex flex-[2] flex-col border-t md:border-t-0 md:border-l">
                <CardHeader>
                    <CardTitle>Daftar Lagu</CardTitle>
                    <CardDescription>{worksheet.songs.length} lagu</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 overflow-hidden p-4 pt-0">
                    <ScrollArea className="h-full pr-3">
                    <div className="space-y-2">
                        {worksheet.songs.map((song, index) => (
                        <div
                            key={song.id}
                            onClick={() => handleSelectSong(song)}
                            className={cn(
                            'group flex cursor-pointer items-center gap-2 rounded-lg border border-transparent p-3 transition-colors',
                            selectedSong?.id === song.id
                                ? 'border-primary bg-primary/10'
                                : 'hover:bg-muted/50'
                            )}
                        >
                            <GripVertical className="h-5 w-5 shrink-0 text-muted-foreground" />
                            <div className="flex-1">
                            <p className="font-semibold text-card-foreground">{song.title}</p>
                            <p className="text-sm text-muted-foreground">{song.number}</p>
                            </div>
                            <div className="flex items-center gap-1 opacity-100 md:opacity-0 transition-opacity group-hover:opacity-100">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/song/edit/${song.id}?worksheetId=${worksheetId}`);
                                }}
                            >
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={index === 0}
                                onClick={(e) => {
                                e.stopPropagation();
                                reorderSongInWorksheet(song.id, worksheet.id, 'up');
                                }}
                            >
                                <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={index === worksheet.songs.length - 1}
                                onClick={(e) => {
                                e.stopPropagation();
                                reorderSongInWorksheet(song.id, worksheet.id, 'down');
                                }}
                            >
                                <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={(e) => {
                                e.stopPropagation();
                                removeSongFromWorksheet(song.id, worksheet.id);
                                }}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                            </div>
                        </div>
                        ))}
                        {worksheet.songs.length === 0 && (
                            <div className="text-center py-10 text-card-foreground">
                                <p className="text-sm text-muted-foreground">Lembar kerja ini kosong.</p>
                                <Button variant="link" onClick={() => router.push(`/song/add?worksheetId=${worksheetId}`)}>Tambah lagu baru</Button>
                            </div>
                        )}
                    </div>
                    </ScrollArea>
                </CardContent>
            </div>
        </Card>
      </main>

      <Dialog open={isEditNameOpen} onOpenChange={setIsEditNameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ubah Nama Lembar Kerja</DialogTitle>
            <DialogDescription>
              Masukkan nama baru untuk lembar kerja Anda.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={worksheetName}
              onChange={(e) => setWorksheetName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUpdateWorksheetName()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditNameOpen(false)}>Batal</Button>
            <Button onClick={handleUpdateWorksheetName}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
