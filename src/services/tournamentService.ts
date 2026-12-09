import API from "../utils/axiosInstance";

// Get All Tournaments
export const getAllTournamentsService = async () => {
    try {
        // console.log(payload);
        const response = await API.get("/tournament");
        console.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Get Tournament
export const getTournamentService = async (tournamentId: string) => {
    try {
        const response = await API.get(`/tournament/${tournamentId}`);
        console.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};