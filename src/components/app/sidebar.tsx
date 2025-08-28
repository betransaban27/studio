'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useWorshipFlow } from '@/context/worship-flow-context';
import { FilePlus2, ListMusic, Music, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Song } from '@/lib/types';

interface SidebarProps {
  onEditSong: (song: Song) => void;
  onAddNewSong: () => void;
}

export function Sidebar({ onEditSong, onAddNewSong }: SidebarProps) {
  const {
    songs,
    worksheets,
    activeWorksheetId,
    setActiveWorksheetId,
    createWorksheet,
    addSongToWorksheet,
    deleteSong,
  } = useWorshipFlow();
  const [newWorksheetName, setNewWorksheetName] = useState('');

  const handleCreateWorksheet = () => {
    createWorksheet(newWorksheetName);
    setNewWorksheetName('');
  };

  return (
    <aside className="flex h-full w-full flex-col border-r bg-secondary/20 md:w-80">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        <Card className="bg-card/50">
          <CardHeader className="flex-row items-center justify-between space-y-0 p-4">
            <h2 className="font-headline text-lg font-semibold text-card-foreground">Worksheets</h2>
            <ListMusic className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex gap-2">
              <Input
                placeholder="New worksheet name..."
                value={newWorksheetName}
                onChange={(e) => setNewWorksheetName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateWorksheet()}
                className="bg-background text-foreground"
              />
              <Button size="icon" onClick={handleCreateWorksheet} aria-label="Create Worksheet">
                <FilePlus2 className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="mt-4 h-[150px]">
              <div className="flex flex-col gap-1 pr-3">
                {worksheets.map((worksheet) => (
                  <Button
                    key={worksheet.id}
                    variant={activeWorksheetId === worksheet.id ? 'default' : 'ghost'}
                    className="w-full justify-start text-left"
                    onClick={() => setActiveWorksheetId(worksheet.id)}
                  >
                    {worksheet.name}
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="flex-1 bg-card/50">
          <CardHeader className="flex-row items-center justify-between space-y-0 p-4">
            <h2 className="font-headline text-lg font-semibold text-card-foreground">Song Library</h2>
            <Music className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="h-full p-4 pt-0">
             <ScrollArea className="h-[calc(100vh-450px)]">
              <div className="space-y-2 pr-3">
                {songs.map((song) => (
                  <div
                    key={song.id}
                    className="group flex cursor-pointer items-center justify-between rounded-md p-2 hover:bg-muted/50"
                    onClick={() =>
                      activeWorksheetId && addSongToWorksheet(song.id, activeWorksheetId)
                    }
                  >
                    <div>
                      <p className="font-semibold text-card-foreground">{song.title}</p>
                      <p className="text-sm text-muted-foreground">{song.number}</p>
                    </div>
                     <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); onEditSong(song); }}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
