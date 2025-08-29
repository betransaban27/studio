'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useWorshipFlow } from '@/context/worship-flow-context';
import { FilePlus2, FolderKanban, Library, Music, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function Home() {
  const router = useRouter();
  const { worksheets, createWorksheet, deleteWorksheet } = useWorshipFlow();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newWorksheetName, setNewWorksheetName] = useState('');

  const handleCreateWorksheet = () => {
    if (newWorksheetName.trim()) {
      createWorksheet(newWorksheetName);
      setNewWorksheetName('');
      setDialogOpen(false);
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-secondary/20 px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Music className="h-6 w-6 text-primary" />
          <h1 className="font-headline text-xl font-semibold tracking-tight">
            WorshipFlow
          </h1>
        </div>
        <div className='flex items-center gap-2'>
            <Button variant="outline" onClick={() => router.push('/library')} size="sm">
                <Library className="mr-2 h-4 w-4" />
                Song Library
            </Button>
            <Button onClick={() => setDialogOpen(true)} size="sm">
              <FilePlus2 className="mr-2 h-4 w-4" />
              New Worksheet
            </Button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="space-y-4">
          {worksheets.map((worksheet) => (
            <Card
              key={worksheet.id}
              className="cursor-pointer bg-secondary/30 hover:bg-secondary/60"
              onClick={() => router.push(`/worksheet/${worksheet.id}`)}
            >
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-4">
                    <FolderKanban className="h-8 w-8 text-primary" />
                    <div>
                    <CardTitle>{worksheet.name}</CardTitle>
                    <CardDescription>
                        {worksheet.songs.length} songs
                    </CardDescription>
                    </div>
                </div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                         <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={e => e.stopPropagation()}>
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the worksheet.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={(e) => {
                            e.stopPropagation();
                            deleteWorksheet(worksheet.id)
                        }}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </CardHeader>
            </Card>
          ))}
          {worksheets.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-muted-foreground">No worksheets found.</p>
              <p className="text-muted-foreground">
                Create one to get started.
              </p>
            </div>
          )}
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Worksheet</DialogTitle>
            <DialogDescription>
              Enter a name for your new worksheet.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Worksheet name"
              value={newWorksheetName}
              onChange={(e) => setNewWorksheetName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorksheet()}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleCreateWorksheet}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
