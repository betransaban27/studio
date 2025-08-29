'use client';

import { SongForm } from "@/components/app/song-form";
import { useSearchParams } from "next/navigation";

export default function AddSongPage() {
    const searchParams = useSearchParams();
    const worksheetId = searchParams.get('worksheetId') || undefined;

    return <SongForm worksheetId={worksheetId} />
}
