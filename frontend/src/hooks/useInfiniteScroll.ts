import { useEffect, useRef, useState } from 'react';

interface InfiniteScrollOptions {
    threshold?: number;
    rootMargin?: string;
    root?: HTMLElement | null;
}

export const useInfiniteScroll = (options: InfiniteScrollOptions = {}) => {
    const [isIntersecting, setIsIntersecting] = useState(false);
    const targetRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                console.log('Intersection status:', entry.isIntersecting);
                setIsIntersecting(entry.isIntersecting);
            },
            {
                threshold: options.threshold || 0.1,
                rootMargin: options.rootMargin || '100px',
                root: options.root
            }
        );

        const currentTarget = targetRef.current;
        if (currentTarget) {
            observer.observe(currentTarget);
            console.log('Observing element:', currentTarget);
        } else {
            console.log('No target element found');
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [options.threshold, options.rootMargin, options.root]);

    return { targetRef, isIntersecting };
};