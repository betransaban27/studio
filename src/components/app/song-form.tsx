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
  worksheetId: string;
}

export function SongForm({ song, worksheetId }: SongFormProps) {
  const { addSongToWorksheet, updateSongInWorksheet } = useWorshipFlow();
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

  const handleSave = () => {
    if (!title || !lyrics) {
        toast({ title: 'Error', description: 'Judul dan lirik harus diisi.', variant: 'destructive' });
        return;
    };

    if (song) {
      updateSongInWorksheet({ id: song.id, number, title, lyrics }, worksheetId);
      toast({ title: 'Sukses', description: 'Lagu berhasil diperbarui.' });
    } else {
      addSongToWorksheet({ number, title, lyrics }, worksheetId);
      toast({ title: 'Sukses', description: 'Lagu berhasil dibuat dan ditambahkan ke lembar kerja.' });
    }
    
    router.push(`/worksheet/${worksheetId}`);
  };

  const handleBack = () => {
    if (worksheetId) {
      router.push(`/worksheet/${worksheetId}`);
    } else {
      router.push('/');
    }
  }

  return (
      <div className="flex h-screen flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4">
             <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft />
             </Button>
            <h1 className="font-headline text-xl font-semibold">
                {song ? 'Ubah Lagu' : 'Tambah Lagu Baru'}
            </h1>
            <div />
        </header>

        <main className="flex-1 overflow-y-auto p-4">
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Detail Lagu</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="number">Nomor</Label>
                          <Input
                            id="number"
                            value={number}
                            onChange={(e) => setNumber(e.target.value)}
                            className="bg-secondary/50"
                            placeholder="cth: KJ 13"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="title">Judul</Label>
                          <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="bg-secondary/50"
                            placeholder="Judul lagu"
                            required
                          />
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Lirik</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                          id="lyrics"
                          value={lyrics}
                          onChange={(e) => setLyrics(e.target.value)}
                          className="min-h-[300px] bg-secondary/50 text-base"
                          placeholder={`Verse 1\nLirik Anda di sini...\n\nChorus\nLirik lainnya...`}
                          required
                        />
                    </CardContent>
                </Card>
            </div>
        </main>
        <footer className="h-20 border-t p-4 flex items-center justify-center">
            <Button className="w-full" size="lg" onClick={handleSave}>
                <Save className="mr-2"/> Simpan Lagu
            </Button>
       </footer>
      </div>
  );
}
