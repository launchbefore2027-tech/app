import { useMemo, useState } from "react";
import { Wallet, Coins, CircleDollarSign } from "lucide-react";
import UserTable from "./UserTable";
import UpdateProfile from "./UpdateProfile";
import ResponsiveLayout from "@/components/layout";
import { useStoreState } from "easy-peasy";
import { useLocation, useNavigate } from "react-router-dom";

export default function MyAccount() {
    const location = useLocation();
    // Other screens (e.g. claims) can deep-link straight to the profile form
    const [activeTab, setActiveTab] = useState(location.state?.tab === "update" ? "update" : "dashboard");
    const userInfo = useStoreState((state: any) => state.userInfo);
    const userId = userInfo?.user_id;
    const navigate = useNavigate();

    const walletBalance = useMemo(() => {
        return {
            amount: userInfo?.amount_wallet || 0,
            gold: userInfo?.gold_wallet || 0,
            silver: userInfo?.silver_wallet || 0
        };
    }, [userInfo]);

    const redirectToAddFundPage = () => {
        navigate('/add-fund');
    };

    const redirectToClaimPage = () => {
        navigate('/claim');
    };

    return (
        <ResponsiveLayout contentHeight='max-h-[calc(100dvh-120px)]'>
            <div>
                <div className="min-h-screen bg-background text-foreground flex flex-col items-center px-4 py-6">
                    {/* Header */}
                    {/* <div className="w-full flex justify-between items-center max-w-md mb-4">
                        <button className="text-blue-500 text-sm">&lt; Back</button>
                        <h1 className="text-lg font-semibold">Profile</h1>
                        <button className="text-blue-500 text-sm">Confirm</button>
                    </div> */}

                    {/* Avatar */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative">
                            {/* <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-blue-500"> */}
                            <div className="cursor-pointer w-16 h-16 text-lg flex items-center justify-center rounded-full bg-sky-500 text-white font-semibold uppercase">
                                {userInfo?.user_name?.slice(0, 2) ||
                                    userInfo?.email?.slice(0, 2) ||
                                    "U"}
                            </div>
                            {/* </div> */}
                            {/* <button className="absolute bottom-0 right-0 bg-blue-500 p-1.5 rounded-full text-white">
                                <UserCircle size={16} />
                            </button> */}
                        </div>
                        <h2 className="mt-3 text-lg font-semibold">{userInfo?.user_name}</h2>
                        <p className="text-sm text-muted-foreground">{userId}</p>
                    </div>

                    {/* Wallet Summary */}
                    <div className="w-full max-w-md flex justify-around bg-card border border-border rounded-2xl shadow p-3 mb-6">
                        <div onClick={redirectToAddFundPage} className="flex flex-col items-center cursor-pointer">
                            <Wallet className="w-5 h-5 mb-1 text-blue-500 dark:text-blue-400" strokeWidth={1.5} />
                            <p className="text-sm font-medium text-foreground">{walletBalance?.amount?.toLocaleString() ?? '-'}</p>
                            <span className="text-xs text-muted-foreground">Amount</span>
                        </div>
                        <div onClick={redirectToClaimPage} className="flex flex-col items-center cursor-pointer">
                            <Coins className="w-5 h-5 mb-1 text-yellow-500 dark:text-yellow-400" strokeWidth={1.5} />
                            <p className="text-sm font-medium text-foreground">{walletBalance?.gold?.toLocaleString() ?? '-'}</p>
                            <span className="text-xs text-muted-foreground">Gold</span>
                        </div>
                        <div onClick={redirectToClaimPage} className="flex flex-col items-center cursor-pointer">
                            <CircleDollarSign className="w-5 h-5 mb-1 text-gray-400 dark:text-gray-500" strokeWidth={1.5} />
                            <p className="text-sm font-medium text-foreground">{walletBalance?.silver?.toLocaleString() ?? '-'}</p>
                            <span className="text-xs text-muted-foreground">Silver</span>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="w-full max-w-md flex justify-around bg-card border border-border rounded-2xl shadow mb-4">
                        {["dashboard", "update"].map((tab) => (
                            <button
                                key={tab}
                                className={`w-1/2 py-2 rounded-2xl text-sm font-medium transition-colors ${activeTab === tab
                                    ? "bg-blue-500 text-white"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab === "dashboard" ? "Dashboard" : "Update Profile"}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow p-4">
                        {activeTab === "dashboard" ? (
                            <UserTable />
                        ) : (
                            <UpdateProfile />
                        )}
                    </div>
                </div>
            </div>
        </ResponsiveLayout>
    );
}
