'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, MonitorPlay } from 'lucide-react';
import { useWorshipFlow } from '@/context/worship-flow-context';
import { cn } from '@/lib/utils';

export function PreviewPanel() {
  const { selectedSong, getTransformedLyrics } = useWorshipFlow();
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = useMemo(() => {
    if (!selectedSong) return [];
    
    // For now, we are not implementing case transformations in preview
    const lyrics = getTransformedLyrics(selectedSong, 'original');
    const lines = lyrics.split('\n');
    const chunks: string[] = [];
    
    let currentChunk: string[] = [];
    let isLabel = (line: string) => /^(Verse|Chorus|Bridge|Intro|Outro)/i.test(line.trim());

    lines.forEach(line => {
        if (isLabel(line) && currentChunk.length > 0) {
            chunks.push(currentChunk.join('\n'));
            currentChunk = [line];
        } else {
            currentChunk.push(line);
            if (currentChunk.filter(l => l.trim() !== '').length === 4) {
                 chunks.push(currentChunk.join('\n'));
                 currentChunk = [];
            }
        }
    });

    if (currentChunk.length > 0) {
        chunks.push(currentChunk.join('\n'));
    }
    
    return chunks.filter(chunk => chunk.trim() !== '');

  }, [selectedSong, getTransformedLyrics]);

  useEffect(() => {
    setSlideIndex(0);
  }, [selectedSong]);

  if (!selectedSong) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center p-4 text-center">
        <MonitorPlay className="h-16 w-16 text-muted-foreground" />
        <p className="mt-4 font-medium text-card-foreground">Select a song to preview</p>
        <p className="text-sm text-muted-foreground">The slide preview will appear here.</p>
      </div>
    );
  }

  const goToNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const goToPrevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <CardContent className="p-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">
        <div className="flex h-full w-full items-center justify-center p-8">
          <p className="whitespace-pre-wrap text-center font-headline text-2xl font-bold text-white drop-shadow-md md:text-3xl lg:text-4xl">
            {slides[slideIndex]}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <Button size="icon" variant="outline" onClick={goToPrevSlide} disabled={slides.length <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-mono text-sm text-muted-foreground">
          {slides.length > 0 ? `${slideIndex + 1} / ${slides.length}` : '0 / 0'}
        </span>
        <Button size="icon" variant="outline" onClick={goToNextSlide} disabled={slides.length <= 1}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </CardContent>
  );
}
