import React, { useState, useEffect, useImperativeHandle, forwardRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserTicketPredectionService } from "@/services/ticketsService";

import { cn } from "@/lib/utils";
import { Coins, DollarSign, Medal } from "lucide-react";
import Scratch from '../assets/scratch.jpg';

export type TicketType = 'GOLD' | 'SILVER' | 'GOLD_POINTS' | 'SILVER_POINTS' | 'AMOUNT_POINTS';

export interface TicketData {
    id: string;
    type: TicketType;
    value: number;
    isPurchased: boolean;
    ticketNumber?: string;
}

interface TicketProps {
    ticket: any;
    className?: string;
    prevPurchased?: boolean;
}

const getTicketConfig = (result: TicketType) => {
    const configs = {
        "GOLD": {
            textClass: "text-yellow-600",
            icon: <Coins className="w-4 h-4 text-yellow-600" />
        },
        "SILVER": {
            textClass: "text-gray-500",
            icon: <Coins className="w-4 h-4 text-gray-500" />
        },
        "GOLD_POINTS": {
            textClass: "text-yellow-600",
            icon: null
        },
        "SILVER_POINTS": {
            textClass: "text-gray-500",
            icon: null
        },
        "AMOUNT_POINTS": {
            textClass: "text-green-600",
            icon: null
        }
    };

    return configs[result];
};

export function Ticket({ ticket, className, prevPurchased }: TicketProps) {
    const config = getTicketConfig(ticket.result);
    const isPoints = ticket.result.includes('POINTS');
    // const isPrize = ticket.type.includes('prize');
    const isTicketPurchased = ticket.user && prevPurchased;

    // Special values for gold and silver prizes
    const getPrizeValue = () => {
        if (ticket.result === 'GOLD') return `${ticket.gold_weight} ${ticket.gold_weight === '1' ? 'Gram' : 'Grams'}`;
        if (ticket.result === 'SILVER') return `${ticket.silver_weight} ${ticket.silver_weight === '1' ? 'Gram' : 'Grams'}`;
    };

    const displayValue = isPoints ? `+${ticket.silver_points || ticket.amount_points || ticket.gold_points}` : getPrizeValue();

    return (
        <Card className={cn(
            "relative overflow-hidden transition-all duration-200 hover:scale-102",
            "border rounded-md p-2 w-20 h-16 flex flex-col items-center justify-center",
            "bg-card border-border",
            isTicketPurchased ? "border-green-500 bg-green-50" : "border-gray-300 bg-gray-50",
            className
        )}>
            {/* Status indicator */}
            <div className="absolute top-1 right-1">
                <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    isTicketPurchased ? "bg-green-500" : "bg-gray-400"
                )}></div>
            </div>

            {/* Content */}
            {isTicketPurchased ?
                <div className="flex flex-col items-center justify-center text-center">
                    {!isPoints ? (
                        <>
                            {config.icon}
                            <div className={cn("text-xs font-bold mt-1", config.textClass)}>
                                {displayValue}
                            </div>
                        </>
                    ) : (
                        <div className={cn("text-sm font-bold", config.textClass)}>
                            {ticket.result === "GOLD_POINTS" ? '🪙' : ticket.result === "SILVER_POINTS" ? '⚪' : '💵'} {displayValue}
                        </div>
                    )}
                </div> :
                <img
                    src={Scratch} // your scratch image asset
                    alt="Scratch Ticket"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover rounded-xl"
                />
            }
        </Card>
    );
}

const TicketsContainer = forwardRef(({ tournamentId }: { tournamentId: string }, ref) => {
    const [tickets, setTickets] = useState<any[]>([]);
    const [page, setPage] = useState<number>(() => {
        // Load initial page from localStorage if exists
        const savedPage = localStorage.getItem(`tickets_page_${tournamentId}`);
        return savedPage ? Number(savedPage) : 1;
    });
    const [hasMore, setHasMore] = useState(true);

    const fetchTicketsUpToPage = async (savedPage: number) => {
        let allTickets: any[] = [];
        let totalPages = 1;

        for (let p = 1; p <= savedPage; p++) {
            // const res = await UserTicketPredectionService(tournamentId, p, 50);
            // allTickets = [...allTickets, ...res.data.tickets];
            // totalPages = res.data.totalPages; // from backend
        }

        setTickets(allTickets);
        setHasMore(savedPage < totalPages); // show Load More only if more pages exist
    };

    useImperativeHandle(ref, () => ({
        refetch: () => {
            const savedPage = localStorage.getItem(`tickets_page_${tournamentId}`);
            const pageNum = savedPage ? Number(savedPage) : 1;
            setPage(pageNum);
            fetchTicketsUpToPage(pageNum);
        }
    }));

    const handleLoadMore = async () => {
        const nextPage = page + 1;
        setPage(nextPage);
        localStorage.setItem(`tickets_page_${tournamentId}`, String(nextPage));

        // const res = await UserTicketPredectionService(tournamentId, nextPage, 50);
        // setTickets(prev => [...prev, ...res.data.tickets]);
    };

    // Reset page when tournament changes
    useEffect(() => {
        const savedPage = localStorage.getItem(`tickets_page_${tournamentId}`);
        const pageNum = savedPage ? Number(savedPage) : 1;

        setPage(pageNum);
        fetchTicketsUpToPage(pageNum); // fetch all pages up to saved page
    }, [tournamentId]);

    return (
        <div className="flex flex-col gap-4">
            <button
                onClick={() => fetchTicketsUpToPage(page)}
                className="self-end rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
            >
                Refresh Tickets
            </button>

            <div className="flex flex-1 flex-row gap-2 flex-wrap justify-center overflow-scroll max-h-[calc(100dvh-300px)]">
                {tickets.map((ticket, index: number) => {
                    const prevPurchased =
                        index === 0 ? true : Boolean(tickets[index - 1]?.user);
                    return <Ticket key={ticket._id} ticket={ticket} prevPurchased={prevPurchased} />;
                })}
            </div>

            {hasMore && (
                <button
                    onClick={handleLoadMore}
                    className="mx-auto rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
                >
                    Load More
                </button>
            )}
        </div>
    );
});


export default TicketsContainer;
