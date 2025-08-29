'use client';

import { useRouter } from "next/navigation";
import { useWorshipFlow } from "@/context/worship-flow-context";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Library, Music, Plus, Trash2 } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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


export default function LibraryPage() {
    const router = useRouter();
    const { songs, deleteSong } = useWorshipFlow();

    return (
        <div className="flex h-screen w-full flex-col bg-background text-foreground">
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-secondary/20 px-4 md:px-6">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft />
                    </Button>
                    <div className="flex items-center gap-2">
                        <Library className="h-6 w-6 text-primary" />
                        <h1 className="font-headline text-xl font-semibold tracking-tight">
                            Song Library
                        </h1>
                    </div>
                </div>
                <Button onClick={() => router.push('/song/add')} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    New Song
                </Button>
            </header>
            <main className="flex-1 overflow-y-auto p-4 md:p-6">
                <div className="space-y-4">
                {songs.map((song) => (
                    <Card
                    key={song.id}
                    className="cursor-pointer bg-secondary/30 hover:bg-secondary/60"
                    onClick={() => router.push(`/song/edit/${song.id}`)}
                    >
                    <CardHeader className="flex-row items-center justify-between space-y-0">
                        <div className="flex items-center gap-4">
                            <Music className="h-8 w-8 text-primary" />
                            <div>
                                <CardTitle>{song.title}</CardTitle>
                                <CardDescription>
                                {song.number}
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
                                    This action cannot be undone. This will permanently delete the song
                                    from your library and all worksheets.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deleteSong(song.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardHeader>
                    </Card>
                ))}
                {songs.length === 0 && (
                    <div className="py-20 text-center">
                    <p className="text-muted-foreground">No songs in library.</p>
                    <p className="text-muted-foreground">
                        Create one to get started.
                    </p>
                    </div>
                )}
                </div>
            </main>
        </div>
    )
}
