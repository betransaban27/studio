'use client';

import { SongForm } from "@/components/app/song-form";
import { useSearchParams } from "next/navigation";

export default function AddSongPage() {
    const searchParams = useSearchParams();
    const worksheetId = searchParams.get('worksheetId');

    if (!worksheetId) {
        return <div className="p-4">ID Lembar Kerja diperlukan untuk menambah lagu.</div>;
    }

    return <SongForm worksheetId={worksheetId} />
}
