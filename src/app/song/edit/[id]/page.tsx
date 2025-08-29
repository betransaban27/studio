'use client';

import { SongForm } from "@/components/app/song-form";
import { useWorshipFlow } from "@/context/worship-flow-context";
import { useParams, useSearchParams } from "next/navigation";

export default function EditSongPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const { getSongFromWorksheet } = useWorshipFlow();

    const songId = params.id as string;
    const worksheetId = searchParams.get('worksheetId');
    
    if (!worksheetId) {
        return <div className="p-4">Worksheet ID is required to edit a song.</div>;
    }

    const song = getSongFromWorksheet(songId, worksheetId);

    if (!song) {
        return <div className="p-4">Song not found</div>
    }

    return <SongForm song={song} worksheetId={worksheetId} />
}
