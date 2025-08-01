import { forwardRef } from 'react';
import { Card } from "@heroui/card";
import { Artist } from "../pages/home";

interface ArtistCardProps {
    details: Artist
}

export const ArtistCard = forwardRef<HTMLDivElement, ArtistCardProps>(({ details }, ref) => {
    return (
        <Card
            ref={ref}
            className="flex flex-row items-start gap-4 min-h-36 p-2 rounded-lg w-full h-max max-w-md border-none bg-purple-400/50"
            radius="lg"
        >
            <img
                alt={`${details.artist_name}'s image`}
                className="object-cover rounded-lg size-32 aspect-square"
                src={details.artist_img}
                onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(details.artist_name)}`;
                }}
            />

            <div className="flex flex-col justify-between flex-1">
                <div>
                    <h3 className="text-white text-xl font-semibold">{details.artist_name}</h3>
                    <p className="text-sm text-white/70">{details.artist_genre.join(", ")}</p>
                    <p className="text-sm text-white/70">{details.country}</p>
                </div>
            </div>
        </Card>
    )
})