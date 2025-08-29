'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useWorshipFlow } from '@/context/worship-flow-context';
import type { Song } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface SongFormProps {
  song?: Song;
  worksheetId?: string;
}

export function SongForm({ song, worksheetId }: SongFormProps) {
  const { addSong, updateSong } = useWorshipFlow();
  const { toast } = useToast();
  const router = useRouter();

  const [number, setNumber] = useState('');
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');

  useEffect(() => {
    if (song) {
      setNumber(song.number);
      setTitle(song.title);
      setLyrics(song.lyrics);
    }
  }, [song]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !lyrics) {
        toast({ title: 'Error', description: 'Title and lyrics are required.', variant: 'destructive' });
        return;
    };

    if (song) {
      updateSong({ id: song.id, number, title, lyrics });
    } else {
      addSong({ number, title, lyrics }, worksheetId);
    }
    
    if (worksheetId) {
        router.push(`/worksheet/${worksheetId}`);
    } else {
        router.back();
    }
  };

  return (
      <div className="flex h-screen flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4">
             <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft />
             </Button>
            <h1 className="font-headline text-xl font-semibold">
                {song ? 'Edit Song' : 'Add New Song'}
            </h1>
            <Button size="icon" onClick={handleSubmit}>
                <Save />
            </Button>
        </header>

        <main className="flex-1 overflow-y-auto p-4">
            <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Song Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="number">Number</Label>
                          <Input
                            id="number"
                            value={number}
                            onChange={(e) => setNumber(e.target.value)}
                            className="bg-secondary/50"
                            placeholder="e.g., KJ 13"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="title">Title</Label>
                          <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="bg-secondary/50"
                            placeholder="Song title"
                            required
                          />
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Lyrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                          id="lyrics"
                          value={lyrics}
                          onChange={(e) => setLyrics(e.target.value)}
                          className="min-h-[300px] bg-secondary/50 text-base"
                          placeholder={`Verse 1\nYour lyrics here...\n\nChorus\nMore lyrics...`}
                          required
                        />
                    </CardContent>
                </Card>
            </form>
        </main>
      </div>
  );
}
