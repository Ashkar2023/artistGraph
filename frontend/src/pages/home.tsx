import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useDebounce } from "../hooks/useDebounce";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { ArtistCard } from "../components/ArtistCard";

export interface Artist {
    artist_id: string;
    artist_img: string;
    artist_name: string;
    artist_genre: string[];
    country: string;
}

export const Home = () => {
    const [showSearch, setShowSearch] = useState(false);
    const [focused, setFocused] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [artists, setArtists] = useState<Artist[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const debouncedSearch = useDebounce(searchQuery, 300);
    const { targetRef, isIntersecting } = useInfiniteScroll({
        threshold: 0.5,
        rootMargin: "100px",
    });

    const fetchArtists = async (query: string, pageNum: number) => {
        try {
            setLoading(true);
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/search.php?query=${encodeURIComponent(query)}&page=${pageNum}`
            );
            const data = await response.json();

            if (pageNum === 1) {
                setArtists(data);
            } else {
                setArtists(prev => [...prev, ...data]);
            }

            setHasMore(data.length > 0);
        } catch (error) {
            console.error("Error fetching artists:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (debouncedSearch) {
            setPage(1);
            fetchArtists(debouncedSearch, 1);
        } else {
            setArtists([]);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        if (isIntersecting && hasMore && !loading && debouncedSearch) {
            setPage(prev => {
                const nextPage = prev + 1;
                fetchArtists(debouncedSearch, nextPage);
                return nextPage;
            });
        }
    }, [isIntersecting, hasMore, loading, debouncedSearch]);

    return (
        <div className="relative min-h-screen bg-[linear-gradient(to_bottom,_#000000_0%,_#150050_55%,_#3f0071_76%,_#610094_100%)] text-white px-4 py-6">
            <AnimatePresence>
                {!showSearch && (
                    <motion.h1
                        key="graph"
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        transition={{ duration: 1 }}
                        onAnimationComplete={() => setTimeout(() => setShowSearch(true), 1000)}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl md:text-8xl whitespace-nowrap font-black text-center"
                    >
                        Artist Graph
                        <div className="flex flex-col items-center mt-4">
                            <img src="/crowdspace-logo-dark-theme.svg" className="max-h-8" alt="" />
                            <p className="text-sm text-white/70 mt-2">By Crowdspace</p>
                        </div>
                    </motion.h1>
                )}

                {showSearch && (
                    <motion.div
                        key="search"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col items-center mt-8"
                    >
                        {/* Search Input */}
                        <motion.h1
                            key="graph"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 7 }}
                            className="text-lg md:text-2xl md:whitespace-nowrap mb-2 font-black text-center"
                        >
                            Artist Graph
                        </motion.h1>
                        <input
                            type="text"
                            placeholder="Ex: Arijit singh, Coldplay"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setFocused(true)}
                            className="w-full max-w-xl px-6 py-4 rounded-xl bg-white/20 backdrop-blur-md text-white placeholder-white/60 outline-none border border-white/30 focus:border-white transition"
                        />

                        {/* Artist Results */}
                        {(focused && artists.length > 0) && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.4 }}
                                className="mt-6 w-full max-w-5xl h-[75vh] scrollbar-hide bg-gradient-to-b from-purple-950 to-black/40 rounded-xl py-4 overflow-y-auto grid place-items-center grid-cols-1 md:grid-cols-2 gap-6 px-2"
                            >
                                {artists.map((artist, index) => (
                                    <ArtistCard details={artist} />
                                ))}

                                {/* Loading */}
                                <div ref={targetRef} className="w-full py-4 text-center col-span-full">
                                    {loading && <p className="text-white/60">Loading more artists...</p>}
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
