import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, RefreshCw, MoreHorizontal, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { userDashboardService } from '@/services/ticketsService';
import ResponsiveLayout from '@/components/layout';
import { useStoreState, Action, State } from 'easy-peasy'; // Import easy-peasy hooks
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Import Card components

// Define interface for the relevant part of the store state
interface StoreModel {
    userInfo: { user_id?: string } | null; // Changed id to user_id
    // Add other state properties if needed by this component
}


const UserDashboardTable = () => {
    const [tickets, setTickets] = useState<any[]>([]); // Add type annotation if possible
    const [filteredTickets, setFilteredTickets] = useState<any[]>([]); // Add type annotation if possible
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null); // Type error state
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);
    const [totalPages, setTotalPages] = useState(0);
    const userInfo = useStoreState((state: State<StoreModel>) => state.userInfo); // Get userInfo from store
    const userId = userInfo?.user_id; // Changed from userInfo?.id to userInfo?.user_id

    useEffect(() => {
        const fetchUsers = async () => {
            if (!userId) { // Check if userId is available
                setError("User ID not found. Cannot fetch data."); // Keep this error for debugging
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                setError(null); // Reset error state
                // Use the dynamic userId
                const response = await userDashboardService({ user_id: userId });
                if (!response.success) {
                    throw new Error(response.message || 'Failed to fetch user data');
                }
                const data = response?.data || []; // Ensure data is an array
                console.log(data);
                // Filter to only include scratched/claimed tickets (tickets with a result)
                const claimedTickets = data.filter((ticket: any) => ticket.claim_status === "CLAIMED");
                setTickets(claimedTickets);
                // setFilteredTickets(data); // Filtering is handled by the next useEffect
                // setTotalPages(Math.ceil(data.length / itemsPerPage)); // Total pages is handled by the next useEffect
                setLoading(false);
            } catch (err: any) { // Explicitly type err
                setError(err.message);
                setLoading(false);
            }
        };

        fetchUsers();
    }, [userId, itemsPerPage]); // userId is already in dependency array

    useEffect(() => {
        // Filter tickets based on search query
        // Ensure properties exist before calling toLowerCase() - This part seems okay
        const results = tickets.filter(ticket =>
            (ticket.user && ticket.user.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (ticket.result && ticket.result.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (ticket.winning_code && ticket.winning_code.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (ticket.claim_status && ticket.claim_status.toLowerCase().includes(searchQuery.toLowerCase()))
        );
        setFilteredTickets(results);
        setTotalPages(Math.ceil(results.length / itemsPerPage));
        // Reset to first page only if tickets or itemsPerPage change, not just search query
        if (searchQuery === '' || tickets.length > 0) {
            setCurrentPage(1);
        }
    }, [searchQuery, tickets, itemsPerPage]);


    const handleSort = (key: string) => { // Add type annotation for key
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });

        setFilteredTickets(prev => [...prev].sort((a, b) => {
            // Handle null or undefined values gracefully
            const valA = a[key] ?? '';
            const valB = b[key] ?? '';

            if (valA < valB) {
                return direction === 'ascending' ? -1 : 1;
            }
            if (valA > valB) {
                return direction === 'ascending' ? 1 : -1;
            }
            return 0;
        }));
    };

    // Get current page of tickets
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTickets = filteredTickets.slice(indexOfFirstItem, indexOfLastItem);

    // Change page
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber); // Add type annotation
    const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
    const firstPage = () => setCurrentPage(1);
    const lastPage = () => setCurrentPage(totalPages);

    if (error) {
        return (

            <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"> {/* Added dark mode styles */}
                <div className="p-6">
                    <div className="text-center text-red-500">
                        <p>Error loading user data: {error}</p>
                        <Button
                            variant="outline"
                            className="mt-4"
                            onClick={() => window.location.reload()}
                        >
                            Try Again
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (

        <div className="w-full bg-card text-card-foreground rounded-lg">
            {/* Header remains the same */}
            <div className="">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        {/* Apply dark mode text color */}
                        <h2 className="text-xl font-semibold text-foreground">User Tickets</h2>
                        {/* Apply dark mode text color */}
                        <p className="text-sm text-muted-foreground">
                            View your purchased tickets and claim status.
                        </p>
                    </div>
                    {/* Only show search bar if there are tickets */}
                    {!loading && filteredTickets.length > 0 && (
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            {/* Adjusted width for responsiveness */}
                            <div className="flex items-center relative w-full md:w-64">
                                {/* Search icon color might adapt, but explicitly set if needed */}
                                <Search className="absolute left-2 h-4 w-4 text-muted-foreground" />
                                {/* Input component should handle theme */}
                                <Input
                                    placeholder="Search tickets..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="p-4 md:p-6 pl-0 pr-0">
                {loading ? (
                    <div className="h-24 flex items-center justify-center text-muted-foreground">
                        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                        Loading user data...
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="h-24 flex items-center justify-center text-muted-foreground">
                        No claimed tickets yet.
                    </div>
                ) : (
                    <>
                        {/* Table View for Medium Screens and Up */}
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-sm min-w-[800px]">
                                <thead >
                                    {/* Apply dark mode background and border */}
                                    <tr className="border-b bg-muted/50">
                                        {/* Apply dark mode text color to headers */}
                                        <th
                                            onClick={() => handleSort('result')}
                                            className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap"
                                        >
                                            <div className="flex items-center w-max">Result<ArrowUpDown className="ml-2 h-4 w-4" /></div>
                                        </th>
                                        <th className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap">
                                            <div className="flex items-center w-max">Amount Points</div>
                                        </th>
                                        <th className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap">
                                            <div className="flex items-center w-max">Gold Points</div>
                                        </th>
                                        <th className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap">
                                            <div className="flex items-center w-max">Silver Points</div>
                                        </th>
                                        <th
                                            onClick={() => handleSort('claim_status')}
                                            className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap"
                                        >
                                            <div className="flex items-center w-max">Claim Status<ArrowUpDown className="ml-2 h-4 w-4" /></div>
                                        </th>
                                        <th
                                            onClick={() => handleSort('winning_code')}
                                            className="h-10 px-2 text-left font-medium text-muted-foreground cursor-pointer whitespace-nowrap"
                                        >
                                            <div className="flex items-center w-max">Winning Code<ArrowUpDown className="ml-2 h-4 w-4" /></div>
                                        </th>
                                    </tr>
                                </thead>
                                {/* Apply dark mode divider color */}
                                <tbody className="divide-y divide-border">
                                    {currentTickets.map((user: any) => ( // Add type annotation for user
                                        // Apply dark mode hover background
                                        <tr key={user._id} className="border-b border-border hover:bg-muted/50">
                                            {/* Apply dark mode text color to cells */}
                                            <td className="p-2 align-middle text-foreground whitespace-nowrap">{user.result || '-'}</td>
                                            <td className="p-2 align-middle text-foreground whitespace-nowrap">{user.amount_points > 0 ? user.amount_points : '-'}</td>
                                            <td className="p-2 align-middle text-foreground whitespace-nowrap">{user.gold_points > 0 ? user.gold_points : '-'}</td>
                                            <td className="p-2 align-middle text-foreground whitespace-nowrap">{user.silver_points > 0 ? user.silver_points : '-'}</td>
                                            <td className="p-2 align-middle text-foreground whitespace-nowrap">{user?.claim_status || '-'}</td>
                                            <td className="p-2 align-middle max-w-[150px] sm:max-w-[200px] truncate text-foreground whitespace-nowrap">{user.winning_code || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls - Remain below both views */}
                        <div className="mt-4 flex flex-col items-center gap-4 md:flex-row md:justify-between">
                            {/* Items per page and results count */}
                            <div className="flex items-center gap-2 w-full justify-center md:w-auto md:justify-start">
                                {/* Apply dark mode styles to select */}
                                <select
                                    className="border rounded px-2 py-1 text-sm bg-background text-foreground border-input"
                                    value={itemsPerPage}
                                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                                >
                                    <option value={10}>10 per page</option>
                                    <option value={20}>20 per page</option>
                                    <option value={50}>50 per page</option>
                                </select>
                                {/* Apply dark mode text color */}
                                <span className="text-sm text-muted-foreground text-center md:text-left">
                                    Showing {filteredTickets.length > 0 ? indexOfFirstItem + 1 : 0} to {Math.min(indexOfLastItem, filteredTickets.length)} of {filteredTickets.length} results
                                </span>
                            </div>

                            {/* Pagination buttons */}
                            <div className="flex items-center justify-center gap-1 flex-wrap">
                                {/* Buttons should handle theme via variants */}
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={firstPage}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8"
                                >
                                    <ChevronsLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={prevPage}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>

                                {/* Page number display */}
                                <div className="flex items-center gap-1 mx-1">
                                    {/* Display page numbers */}
                                    {[...Array(totalPages)].map((_, i) => {
                                        const pageNum = i + 1;
                                        const isCurrent = currentPage === pageNum;
                                        const showPage =
                                            pageNum === 1 || // First page
                                            pageNum === totalPages || // Last page
                                            (pageNum >= currentPage - 1 && pageNum <= currentPage + 1); // Pages around current (reduced range for brevity)

                                        const showEllipsisBefore = pageNum === currentPage - 2 && currentPage > 3;
                                        const showEllipsisAfter = pageNum === currentPage + 2 && currentPage < totalPages - 2;


                                        if (showPage) {
                                            return (
                                                <Button
                                                    key={i}
                                                    variant={isCurrent ? "default" : "outline"}
                                                    className="h-8 w-8 p-0"
                                                    onClick={() => paginate(pageNum)}
                                                >
                                                    {pageNum}
                                                </Button>
                                            );
                                        } else if (showEllipsisBefore || showEllipsisAfter) {
                                            // Show ellipsis
                                            return <span key={`ellipsis-${i}`} className="px-1 text-muted-foreground">...</span>;
                                        }
                                        return null;
                                    })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={nextPage}
                                    disabled={currentPage === totalPages || totalPages === 0} // Added totalPages === 0 check
                                    className="h-8 w-8"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={lastPage}
                                    disabled={currentPage === totalPages || totalPages === 0} // Added totalPages === 0 check
                                    className="h-8 w-8"
                                >
                                    <ChevronsRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default UserDashboardTable;