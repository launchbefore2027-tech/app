import API from "../utils/axiosInstance";
import { logger } from "@/utils/logger";

// Buy Tickets. A timeout stops a hung connection from leaving the purchase
// overlay up forever; the app then re-syncs tickets and balance.
const BUY_TIMEOUT_MS = 30_000;
export const buyTicketService = async (payload: any) => {
    try {
        logger.log(payload);
        const response = await API.post("/ticket/buy", payload, { timeout: BUY_TIMEOUT_MS });
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Claim ticket
export const claimTicketService = async (payload: any) => {
    try {
        logger.log(payload);
        const response = await API.post("/ticket/claim", payload);
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Winners list
export const winnersListService = async (tournamentId: string) => {
    try {
        const response = await API.get(`/ticket/winners-list/${tournamentId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// User Dashboard
export const userDashboardService = async (payload: any) => {
    try {
        logger.log(payload);
        const response = await API.post("/ticket/user-dashboard", payload);
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};


// user Ticket Predection service get 50 tickets 
// export const UserTicketPredectionService = async (tournamentId: string) => {
//     try {
//         console.log(tournamentId);
//         const response = await API.get(`/ticket/ticket-predection/${tournamentId}?skip=${skip}&limit=${limit}`);
//         console.log(response);
//         return response.data;
//     } catch (error) {
//         throw error;
//     }
// };

// export const UserTicketPredectionService = async (
//     tournamentId: string,
//     page: number = 1,
//     limit: number = 50
// ) => {
//     try {
//         // Send page & limit as query params
//         const response = await API.get(
//             `/ticket/ticket-predection/${tournamentId}`,
//             {
//                 params: { page, limit },
//             }
//         );
//         return response.data;
//     } catch (error) {
//         console.error("Error in UserTicketPredectionService:", error);
//         throw error;
//     }
// };

// user Ticket with PURCHASED CLAIM STATUS  
export const pendingTicketsService = async (tournamentId: string, userId: string) => {
    try {
        logger.log(tournamentId);
        const response = await API.get(`/ticket/get-pending-tickets/${tournamentId}/${userId}`);
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};