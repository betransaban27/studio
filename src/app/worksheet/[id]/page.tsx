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
  Library,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { PreviewPanel } from '@/components/app/preview-panel';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export default function WorksheetPage() {
  const router = useRouter();
  const params = useParams();
  const {
    getWorksheetById,
    removeSongFromWorksheet,
    reorderSongInWorksheet,
    exportWorksheet,
    songs: songLibrary,
    addSongToWorksheet,
  } = useWorshipFlow();

  const worksheetId = params.id as string;
  const worksheet = getWorksheetById(worksheetId);

  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  useEffect(() => {
    if (worksheet && worksheet.songs.length > 0) {
      setSelectedSong(worksheet.songs[0]);
    } else {
      setSelectedSong(null);
    }
  }, [worksheet]);
  
  if (!worksheet) {
    return <div className="p-4">Worksheet not found.</div>;
  }
  
  const handleSelectSong = (song: Song) => {
      setSelectedSong(song)
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between border-b px-2 md:px-4">
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft />
            </Button>
            <div className='flex-1'>
                <h1 className="font-headline text-lg font-semibold truncate">{worksheet.name}</h1>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <Button
                onClick={() => exportWorksheet(worksheetId)}
                variant="outline"
                size="icon"
                disabled={worksheet.songs.length === 0}
            >
                <Download className="h-4 w-4" />
            </Button>
            <Sheet>
                <SheetTrigger asChild>
                    <Button><Plus /> Add Song</Button>
                </SheetTrigger>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Add from Library</SheetTitle>
                        <SheetDescription>Select a song to add to this worksheet.</SheetDescription>
                    </SheetHeader>
                    <div className="py-4 flex flex-col gap-4">
                        <Button variant="outline" onClick={() => router.push(`/song/add?worksheetId=${worksheetId}`)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create New Song
                        </Button>
                        <Button variant="secondary" onClick={() => router.push('/library')}>
                            <Library className="mr-2 h-4 w-4" />
                            Go to Main Library
                        </Button>
                    </div>
                    <ScrollArea className='h-[calc(100vh-200px)] mt-4'>
                        <div className="space-y-2 pr-3">
                        {songLibrary.map((song) => (
                          <div
                            key={song.id}
                            className="group flex cursor-pointer items-center justify-between rounded-md p-3 hover:bg-muted/50"
                             onClick={() => addSongToWorksheet(song.id, worksheetId)}
                          >
                            <div>
                              <p className="font-semibold text-card-foreground">{song.title}</p>
                              <p className="text-sm text-muted-foreground">{song.number}</p>
                            </div>
                            <Plus className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100" />
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6">
        <div className="flex-1">
             <Card className="sticky top-6 flex flex-col bg-card/50">
              <CardHeader className='py-4'>
                <CardTitle className="font-headline text-lg font-semibold text-card-foreground">
                  {selectedSong?.title || "Slide Preview"}
                </CardTitle>
              </CardHeader>
              <PreviewPanel song={selectedSong}/>
            </Card>
        </div>

        <div className="flex-1 md:flex-[2_2_0%]">
          <Card>
            <CardHeader>
                <CardTitle>Song List</CardTitle>
                <CardDescription>{worksheet.songs.length} songs</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[calc(100vh-500px)]">
                  <div className="space-y-2 pr-3">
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
                            <p className="text-sm text-muted-foreground">This worksheet is empty.</p>
                             <Button variant="link" onClick={() => router.push(`/song/add?worksheetId=${worksheetId}`)}>Add a new song</Button>
                        </div>
                    )}
                  </div>
                </ScrollArea>
            </CardContent>
           </Card>
        </div>
      </main>
    </div>
  );
}
