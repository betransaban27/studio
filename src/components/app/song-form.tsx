'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useWorshipFlow } from '@/context/worship-flow-context';
import type { Song } from '@/lib/types';
import { Sparkles, LoaderCircle } from 'lucide-react';
import { suggestLyricLabels } from '@/ai/flows/suggest-lyric-labels';
import { useToast } from '@/hooks/use-toast';

interface SongFormProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  song: Song | null;
}

export function SongForm({ isOpen, setIsOpen, song }: SongFormProps) {
  const { addSong, updateSong } = useWorshipFlow();
  const { toast } = useToast();
  const [number, setNumber] = useState('');
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    if (song) {
      setNumber(song.number);
      setTitle(song.title);
      setLyrics(song.lyrics);
    } else {
      setNumber('');
      setTitle('');
      setLyrics('');
    }
  }, [song, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !lyrics) {
        toast({ title: 'Error', description: 'Title and lyrics are required.', variant: 'destructive' });
        return;
    };

    if (song) {
      updateSong({ id: song.id, number, title, lyrics });
    } else {
      addSong({ number, title, lyrics });
    }
    setIsOpen(false);
  };

  const handleSuggestLabels = async () => {
    if (!lyrics.trim()) {
        toast({ title: 'Info', description: 'Please enter some lyrics first.' });
        return;
    }
    setIsAiLoading(true);
    try {
        const result = await suggestLyricLabels({ lyrics });
        
        const labeledLyrics = result.reduce((acc, current, index, array) => {
            const prevLabel = index > 0 ? array[index - 1].label : null;
            if (current.label !== prevLabel) {
                acc += `\n${current.label}\n`;
            }
            acc += `${current.line}\n`;
            return acc;
        }, '').trim();
        
        setLyrics(labeledLyrics);
        toast({ title: 'Success', description: 'AI has suggested labels for your lyrics.' });
    } catch (error) {
        console.error('AI Error:', error);
        toast({ title: 'Error', description: 'Failed to get AI suggestions.', variant: 'destructive' });
    } finally {
        setIsAiLoading(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px] bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle className="font-headline">{song ? 'Edit Song' : 'Add New Song'}</DialogTitle>
          <DialogDescription>
            Fill in the details for the song. You can use AI to help label verses and choruses.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="number" className="text-right">
                Number
              </Label>
              <Input
                id="number"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                className="col-span-3 bg-background text-foreground"
                placeholder="e.g., KJ 13"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-3 bg-background text-foreground"
                placeholder="Song title"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="lyrics" className="text-right pt-2">
                Lyrics
              </Label>
              <div className="col-span-3 space-y-2">
                <Textarea
                  id="lyrics"
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  className="min-h-[200px] bg-background text-foreground"
                  placeholder={`Verse 1\nYour lyrics here...\n\nChorus\nMore lyrics...`}
                  required
                />
                 <Button type="button" variant="outline" size="sm" onClick={handleSuggestLabels} disabled={isAiLoading}>
                    {isAiLoading ? (
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Suggest Labels with AI
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Save Song</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
