import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useDebounce } from "../hooks/useDebounce";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { ArtistCard } from "../components/ArtistCard";
import { Waveform } from 'ldrs/react';
import 'ldrs/react/Waveform.css';

export interface Artist {
    artist_id: string;
    artist_img: string;
    artist_name: string;
    artist_genre: string[];
    country: string;
}

export const Home = () => {
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [artists, setArtists] = useState<Artist[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const resultContainer = useRef<HTMLDivElement>(null);

    const debouncedSearch = useDebounce(searchQuery, 300);
    const { targetRef, isIntersecting } = useInfiniteScroll({
        threshold: 0.1,
        rootMargin: "0px",
        root: resultContainer.current // Remove the ! operator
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

            setHasMore(data.length >= 10);
        } catch (error) {
            console.error("Error fetching artists:", error);
        } finally {
            setLoading(false);
        }
    };

    // Handle new search queries - reset page and clear results
    useEffect(() => {
        if (!debouncedSearch) {
            setArtists([]);
            setPage(1);
            setHasMore(true);
            return;
        }

        resultContainer.current?.scrollTo({ top: 0, behavior: "smooth" })
        // Reset page to 1 for new searches
        setPage(1);
        setHasMore(true);
    }, [debouncedSearch]);

    // Handle fetching data when search query or page changes
    useEffect(() => {
        console.log(page)
        if (!debouncedSearch) return;

        fetchArtists(debouncedSearch, page);
    }, [debouncedSearch, page]);

    // Handle infinite scroll
    useEffect(() => {
        if (isIntersecting && hasMore && !loading && debouncedSearch && page > 1) {
            setPage(prev => prev + 1);
        }
    }, [isIntersecting, hasMore, loading, debouncedSearch, page]);

    return (
        <div className="relative min-h-screen bg-[linear-gradient(to_bottom,_#000000_0%,_#150050_55%,_#3f0071_76%,_#610094_100%)] text-white px-4 py-6">
            <AnimatePresence>
                {!showSearch && (
                    <motion.h1
                        key="graph"
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        transition={{ duration: 0.6 }}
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
                        <motion.h1
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1 }}
                            className="text-lg md:text-2xl md:whitespace-nowrap mb-2 font-black text-center"
                        >
                            Artist Graph
                        </motion.h1>

                        {/* Search Input */}
                        <input
                            type="text"
                            placeholder="Ex: Arijit Singh, Coldplay"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full max-w-xl px-6 py-4 rounded-xl bg-white/20 backdrop-blur-md text-white placeholder-white/60 outline-none border border-white/30 focus:border-white transition"
                        />

                        {/* Loader on typing / searching */}
                        {loading && artists.length === 0 && (
                            <div className="mt-6">
                                <Waveform size="40" stroke="3.5" speed="1" color="white" />
                            </div>
                        )}

                        {/* Artist Results */}
                        {artists.length > 0 && (
                            <motion.div
                                ref={resultContainer}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                                className="mt-6 w-full max-w-5xl h-[70vh] scrollbar-hide bg-gradient-to-b from-purple-950 to-black/40 rounded-xl py-4 overflow-y-auto grid place-items-center grid-cols-1 md:grid-cols-2 gap-6 px-2"
                            >
                                {artists.map(artist => (
                                    <ArtistCard key={artist.artist_id} details={artist} />
                                ))}

                                {/* Bottom states */}
                                <div className="w-full py-4 text-center col-span-full flex flex-col items-center">
                                    {loading && (
                                        <Waveform size="35" stroke="3.5" speed="1" color="white" />
                                    )}

                                    {!loading && !hasMore && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="flex flex-col items-center text-white/60"
                                        >
                                            <p className="text-lg">🌍 No more artists in this universe!</p>
                                            <p className="text-sm mt-1">Try searching for something else?</p>
                                        </motion.div>
                                    )}

                                    <div
                                        ref={targetRef}
                                        className="h-20 w-full"
                                        aria-hidden="true"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {/* No results fallback */}
                        {!loading && debouncedSearch && artists.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="mt-6 flex flex-col items-center text-white/60"
                            >
                                <p className="text-lg">🎵 No artists found</p>
                                <p className="text-sm mt-1">Try different keywords or check your spelling</p>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};