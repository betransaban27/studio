'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, MonitorPlay, ZoomIn, ZoomOut } from 'lucide-react';
import type { Song } from '@/lib/types';

interface PreviewPanelProps {
  song: Song | null;
}

const renderLyricsWithHighlight = (lyrics: string) => {
  const isLabel = (line: string) => /^(Verse|Chorus|Bridge|Intro|Outro|Ending)/i.test(line.trim());
  
  return lyrics.split('\n').map((line, index) => {
    if (isLabel(line)) {
      return <span key={index} className="text-primary">{line}</span>;
    }
    return <React.Fragment key={index}>{line}</React.Fragment>;
  }).reduce((prev, curr, index) => <>{prev}{index > 0 && '\n'}{curr}</>, <></>);
};


export function PreviewPanel({ song }: PreviewPanelProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [fontSize, setFontSize] = useState(28);

  const slides = useMemo(() => {
    if (!song) return [];
    
    const lyrics = song.lyrics;
    const lines = lyrics.split('\n');
    const chunks: string[] = [];
    
    let currentChunk: string[] = [];
    let isLabel = (line: string) => /^(Verse|Chorus|Bridge|Intro|Outro|Ending)/i.test(line.trim());

    lines.forEach(line => {
        if (isLabel(line) && currentChunk.length > 0) {
            chunks.push(currentChunk.join('\n'));
            currentChunk = [line];
        } else {
            currentChunk.push(line);
            if (currentChunk.filter(l => l.trim() !== '' && !isLabel(l)).length === 4) {
                 chunks.push(currentChunk.join('\n'));
                 currentChunk = [];
            }
        }
    });

    if (currentChunk.length > 0) {
        chunks.push(currentChunk.join('\n'));
    }
    
    return chunks.filter(chunk => chunk.trim() !== '');

  }, [song]);

  useEffect(() => {
    setSlideIndex(0);
  }, [song]);

  if (!song) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center p-4 text-center">
        <MonitorPlay className="h-16 w-16 text-muted-foreground" />
        <p className="mt-4 font-medium text-card-foreground">Pilih lagu untuk pratinjau</p>
        <p className="text-sm text-muted-foreground">Pratinjau slide akan muncul di sini.</p>
      </div>
    );
  }

  const goToNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const goToPrevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };
  
  const increaseFontSize = () => setFontSize(size => Math.min(size + 2, 60));
  const decreaseFontSize = () => setFontSize(size => Math.max(size - 2, 12));

  return (
    <CardContent className="p-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">
        <div className="flex h-full w-full items-center justify-center p-8">
          <div className="whitespace-pre-wrap text-center font-headline font-bold text-white drop-shadow-md" style={{ fontSize: `${fontSize}px`, lineHeight: '1.4' }}>
            {slides.length > 0 ? renderLyricsWithHighlight(slides[slideIndex]) : ''}
          </div>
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
       <div className="mt-4 flex items-center justify-center gap-2">
            <Button size="icon" variant="outline" onClick={decreaseFontSize}>
                <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="w-12 text-center font-mono text-sm text-muted-foreground">{fontSize}px</span>
            <Button size="icon" variant="outline" onClick={increaseFontSize}>
                <ZoomIn className="h-4 w-4" />
            </Button>
        </div>
    </CardContent>
  );
}
