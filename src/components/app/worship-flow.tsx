'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Download,
  Music,
  Plus,
  FileText,
  Sidebar as SidebarIcon,
} from 'lucide-react';
import { useWorshipFlow } from '@/context/worship-flow-context';
import { Sidebar } from './sidebar';
import { WorksheetPanel } from './worksheet-panel';
import { PreviewPanel } from './preview-panel';
import { SongForm } from './song-form';
import type { Song } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"

export function WorshipFlow() {
  const { activeWorksheet } = useWorshipFlow();
  const [songFormOpen, setSongFormOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);

  const handleAddNewSong = () => {
    setEditingSong(null);
    setSongFormOpen(true);
  };

  const handleEditSong = (song: Song) => {
    setEditingSong(song);
    setSongFormOpen(true);
  };

  const handleExport = () => {
    if (!activeWorksheet || activeWorksheet.songs.length === 0) {
      alert('Worksheet is empty or not selected.');
      return;
    }

    const content = activeWorksheet.songs
      .map((song) => {
        return `${song.number}\n${song.title}\n\n${song.lyrics}`;
      })
      .join('\n\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeWorksheet.name}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-secondary/50 px-4 md:px-6">
        <div className="flex items-center gap-2">
           <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <SidebarIcon className="h-5 w-5" />
                <span className="sr-only">Toggle Sidebar</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] p-0">
               <Sidebar onEditSong={handleEditSong} onAddNewSong={handleAddNewSong} />
            </SheetContent>
          </Sheet>
          <Music className="h-6 w-6 text-primary" />
          <h1 className="font-headline text-xl font-semibold tracking-tight">
            WorshipFlow
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleAddNewSong} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Song
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            disabled={!activeWorksheet || activeWorksheet.songs.length === 0}
          >
            <Download className="mr-2 h-4 w-4" />
            Export TXT
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:block">
            <Sidebar onEditSong={handleEditSong} onAddNewSong={handleAddNewSong} />
        </div>

        <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:flex-row md:gap-6 md:p-6">
          <div className="flex-1 md:flex-[2_2_0%]">
            <WorksheetPanel onEditSong={handleEditSong} />
          </div>

          <div className="flex-1 md:flex-[1_1_0%]">
            <Card className="sticky top-6 flex flex-col bg-card/50">
              <div className="flex h-12 items-center justify-between border-b px-4">
                <h2 className="font-headline text-lg font-semibold text-card-foreground">
                  Slide Preview
                </h2>
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <PreviewPanel />
            </Card>
          </div>
        </main>
      </div>

      <SongForm
        isOpen={songFormOpen}
        setIsOpen={setSongFormOpen}
        song={editingSong}
      />
    </div>
  );
}
