export interface Song {
  id: string;
  number: string;
  title: string;
  lyrics: string;
}

export interface Worksheet {
  id: string;
  name: string;
  songs: Song[];
}

export type CaseType = 'original' | 'uppercase' | 'titlecase' | 'sentencecase';
