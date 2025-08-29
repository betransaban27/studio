'use client';

import { SongForm } from "@/components/app/song-form";
import { useWorshipFlow } from "@/context/worship-flow-context";
import { useParams, useSearchParams } from "next/navigation";

export default function EditSongPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { getSongById } = useWorshipFlow();

    const songId = params.id as string;
    const worksheetId = searchParams.get('worksheetId') || undefined;
    const song = getSongById(songId);

    if (!song) {
        return <div className="p-4">Song not found</div>
    }

    return <SongForm song={song} worksheetId={worksheetId} />
}
