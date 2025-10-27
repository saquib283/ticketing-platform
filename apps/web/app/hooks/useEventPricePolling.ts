"use client";

import { useState, useEffect, useRef } from 'react';
import { fetchEventById } from '../lib/api';
import { safeParseFloat } from '../utils/utils';

const POLLING_INTERVAL = 30000;

export default function useEventPricePolling(eventId: number | null, initialPrice: number | null) {

    const [currentPrice, setCurrentPrice] = useState<number | null>(initialPrice);

    const [isLoadingPrice, setIsLoadingPrice] = useState(false);

    const intervalIdRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {

        const cleanupInterval = () => {
            if (intervalIdRef.current) {
                clearInterval(intervalIdRef.current);
                intervalIdRef.current = null;
            }
        };

        if (!eventId) {
            cleanupInterval();
            setCurrentPrice(null);
            setIsLoadingPrice(false);
            return;
        }

        const pollPrice = async () => {

            if (isLoadingPrice) return;

            setIsLoadingPrice(true);
            try {

                const updatedEventData = await fetchEventById(eventId);

                if (updatedEventData) {

                    const newPrice = updatedEventData.priceBreakdown?.finalPrice ?? safeParseFloat(updatedEventData.currentPrice, NaN);

                    if (!isNaN(newPrice)) {
                        setCurrentPrice(newPrice);
                    } else {
                        console.warn("Received invalid price during polling:", updatedEventData);

                    }
                } else {

                    console.warn(`Event ${eventId} not found during price poll.`);
                    cleanupInterval();
                    setCurrentPrice(null);

                }
            } catch (err) {
                console.error("Price polling failed:", err);

            } finally {
                setIsLoadingPrice(false);
            }
        };

        pollPrice();

        intervalIdRef.current = setInterval(pollPrice, POLLING_INTERVAL);

        return cleanupInterval;

    }, [eventId]);

    useEffect(() => {

        if (currentPrice === null && initialPrice !== null) {
            setCurrentPrice(initialPrice);
        }
    }, [initialPrice, currentPrice]);

    return { currentPrice, isLoadingPrice };
}