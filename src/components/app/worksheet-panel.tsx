'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowDown,
  ArrowUp,
  CaseSensitive,
  GripVertical,
  Pencil,
  Trash2,
  ListVideo,
} from 'lucide-react';
import { useWorshipFlow } from '@/context/worship-flow-context';
import type { CaseType, Song } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface WorksheetPanelProps {
  onEditSong: (song: Song) => void;
}

export function WorksheetPanel({ onEditSong }: WorksheetPanelProps) {
  const {
    activeWorksheet,
    selectedSongId,
    setSelectedSongId,
    removeSongFromWorksheet,
    reorderSongInWorksheet,
  } = useWorshipFlow();

  const [caseTypes, setCaseTypes] = useState<Record<string, CaseType>>({});

  const handleCaseChange = (songId: string, caseType: CaseType) => {
    setCaseTypes((prev) => ({ ...prev, [songId]: caseType }));
  };

  if (!activeWorksheet) {
    return (
      <Card className="flex h-full w-full items-center justify-center bg-card/50">
        <div className="text-center text-card-foreground">
          <ListVideo className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 font-headline text-lg font-semibold">
            No Worksheet Selected
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create or select a worksheet to start adding songs.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full w-full bg-card/50">
      <CardHeader>
        <CardTitle className="font-headline text-card-foreground">{activeWorksheet.name}</CardTitle>
        <CardDescription>
          {activeWorksheet.songs.length} songs. Drag to reorder.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="space-y-2 pr-3">
            {activeWorksheet.songs.map((song, index) => (
              <div
                key={song.id}
                onClick={() => setSelectedSongId(song.id)}
                className={cn(
                  'group flex cursor-pointer items-center gap-2 rounded-lg border border-transparent p-3 transition-colors',
                  selectedSongId === song.id
                    ? 'border-primary bg-primary/10'
                    : 'hover:bg-muted/50'
                )}
              >
                <GripVertical className="h-5 w-5 shrink-0 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-semibold text-card-foreground">{song.title}</p>
                  <p className="text-sm text-muted-foreground">{song.number}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <CaseSensitive className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => handleCaseChange(song.id, 'uppercase')}
                      >
                        ALL CAPS
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleCaseChange(song.id, 'titlecase')}
                      >
                        Title Case
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleCaseChange(song.id, 'sentencecase')}
                      >
                        Sentence case
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      reorderSongInWorksheet(song.id, activeWorksheet.id, 'up');
                    }}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === activeWorksheet.songs.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      reorderSongInWorksheet(song.id, activeWorksheet.id, 'down');
                    }}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditSong(song);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSongFromWorksheet(song.id, activeWorksheet.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
             {activeWorksheet.songs.length === 0 && (
                <div className="text-center py-10 text-card-foreground">
                    <p className="text-sm text-muted-foreground">This worksheet is empty. Add songs from the library.</p>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
