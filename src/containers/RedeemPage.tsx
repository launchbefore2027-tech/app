import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, CheckCircle2, Coins, Award, MapPin } from 'lucide-react';
import ResponsiveLayout from '@/components/layout';
import MetalCard from '@/components/MetalCard';
import { createRedemptionRequest, getUserRedemptions } from '@/services/redemptionService';
import { AxiosError } from 'axios';
import { useStoreState } from 'easy-peasy';
import { Link } from 'react-router-dom';
import { loadUserDetails } from '@/lib/userDetails';
import UserClaimHistory from '@/components/UserClaimHistory';

const ADDRESS_FIELDS = ['street', 'area', 'city', 'state'] as const;

const RedeemMetals: React.FC = () => {
    const { toast } = useToast();
    const userInfo = useStoreState((state: any) => state.userInfo);
    const userId = useStoreState((state: any) => state.userInfo?._id);
    const userAddress = useStoreState((state: any) => state.userInfo?.address);

    const walletBalance = useMemo(() => {
        return {
            gold: userInfo?.gold_wallet || 0,
            silver: userInfo?.silver_wallet || 0
        };
    }, [userInfo]);

    // The server ships claims to the saved profile address; this copy is only for
    // showing the player where it goes and blocking claims that would be refused.
    const deliveryAddress = useMemo(() => ({
        street: userAddress?.street?.trim() || '',
        area: userAddress?.area?.trim() || '',
        city: userAddress?.city?.trim() || '',
        state: userAddress?.state?.trim() || '',
    }), [userAddress]);
    const isAddressComplete = ADDRESS_FIELDS.every(field => deliveryAddress[field]);
    const formattedAddress = ADDRESS_FIELDS.map(field => deliveryAddress[field]).filter(Boolean).join(', ');

    // Balances and address may have changed elsewhere (profile edit, admin, another
    // device) — load the current profile once when the claim screen opens.
    useEffect(() => {
        if (userId) loadUserDetails(userId, { force: true }).catch(() => undefined);
    }, [userId]);

    const [goldAmount, setGoldAmount] = useState('');
    const [silverAmount, setSilverAmount] = useState('');
    const [processingMetal, setProcessingMetal] = useState<'gold' | 'silver' | null>(null);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [pendingRedemption, setPendingRedemption] = useState<{
        metal: 'gold' | 'silver';
        amount: string;
    } | null>(null);
    const submittingRef = useRef(false);

    const handleConfirmRedeem = async () => {
        if (!pendingRedemption || submittingRef.current || !userId) return;
        submittingRef.current = true;

        const { metal, amount } = pendingRedemption;
        setShowConfirmation(false);
        setProcessingMetal(metal);

        try {
            await createRedemptionRequest({
                user_id: userId,
                metal_type: metal,
                amount: Math.floor(parseFloat(amount)),
                // Still sent for older API versions; the current API uses the saved profile address
                delivery_address: deliveryAddress,
            });

            // Show success message
            toast({
                title: "Redemption Successful",
                description: `Successfully redeemed ${Math.floor(parseFloat(amount))}mg of ${metal}. Your physical ${metal} will be delivered soon.`,
            });

            // Reset form
            if (metal === 'gold') {
                setGoldAmount('');
            } else {
                setSilverAmount('');
            }

            // Wallet and claim list changed — refresh both
            await Promise.all([
                loadUserDetails(userId, { force: true }).catch(() => undefined),
                getClaimByUsers(),
            ]);

        } catch (error: unknown) {
            console.error("Redemption error:", error);
            const axiosError = error as AxiosError<{ message: string; code?: string }>;
            if (axiosError.response?.data?.code === 'ADDRESS_INCOMPLETE') {
                // The saved profile differs from what this screen showed — resync it
                loadUserDetails(userId, { force: true }).catch(() => undefined);
            }
            toast({
                title: "Redemption Failed",
                description: axiosError.response?.data?.message || "Failed to process redemption. Please try again.",
                variant: "destructive",
            });
        } finally {
            submittingRef.current = false;
            setProcessingMetal(null);
            setPendingRedemption(null);
        }
    };

    const handleRedeem = async (metal: 'gold' | 'silver', amount: string) => {
        const numAmount = parseFloat(amount);
        const roundedAmount = Math.floor(numAmount);

        if (!isAddressComplete) {
            toast({
                title: "Delivery Address Needed",
                description: "Add your street, area, city and state in My Account → Update Profile before claiming.",
                variant: "destructive",
            });
            return;
        }

        if (!numAmount || numAmount <= 0) {
            toast({
                title: "Invalid Amount",
                description: "Please enter a valid amount to redeem.",
                variant: "destructive",
            });
            return;
        }

        // Check minimum amounts
        if (metal === 'gold' && roundedAmount < 1000) {
            toast({
                title: "Minimum Amount Required",
                description: "Minimum redemption for Gold is 1000 milli grams",
                variant: "destructive",
            });
            return;
        }

        if (metal === 'silver' && roundedAmount < 5000) {
            toast({
                title: "Minimum Amount Required",
                description: "Minimum redemption for Silver is 5000 milli grams",
                variant: "destructive",
            });
            return;
        }

        // Check if amount is not a whole number
        if (numAmount !== roundedAmount) {
            toast({
                title: "Invalid Amount",
                description: "Please enter a whole number of milli grams",
                variant: "destructive",
            });
            return;
        }

        const availableBalance = metal === 'gold' ? walletBalance.gold : walletBalance.silver;
        const maxRedeemableAmount = Math.floor(availableBalance);

        // Show info message if entered amount is greater than maximum redeemable (rounded down)
        if (numAmount > availableBalance) {
            if (maxRedeemableAmount > 0) {
                toast({
                    title: "Amount Adjusted",
                    description: `Maximum redeemable amount is ${maxRedeemableAmount}mg. Your amount will be adjusted to ${maxRedeemableAmount}mg.`,
                });
                // Update the input field with the maximum redeemable amount
                if (metal === 'gold') {
                    setGoldAmount(maxRedeemableAmount.toString());
                } else {
                    setSilverAmount(maxRedeemableAmount.toString());
                }
                // Update redemption amount
                amount = maxRedeemableAmount.toString();
            } else {
                toast({
                    title: "Insufficient Balance",
                    description: `You don't have enough ${metal} in your wallet to redeem.`,
                    variant: "destructive",
                });
                return;
            }
        }

        // Store the redemption details and show confirmation
        setPendingRedemption({ metal, amount });
        setShowConfirmation(true);
    };
    const [claimHistory, setClaimHistory] = useState([]);

    const getClaimByUsers = useCallback(async () => {
        if (!userId) return; // prevent call if no userId yet
        try {
            const response = await getUserRedemptions(userId);
            if (response.success) {
                setClaimHistory(response.data);
            }
        } catch (err) {
            console.error("Error fetching claim history:", err);
        }
    }, [userId]);

    useEffect(() => {
        getClaimByUsers();
    }, [getClaimByUsers]);


    return (
        <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
            <div>
                <div className="min-h-screen bg-background p-4 pb-0">
                    <div className="max-w-4xl mx-auto space-y-6">
                        {/* Header */}
                        <div className="text-center space-y-2">
                            <h1 className="text-3xl font-bold text-foreground">Redeem Precious Metals</h1>
                            <p className="text-muted-foreground">
                                Convert your digital precious metals to physical delivery
                            </p>
                        </div>

                        {/* Wallet Overview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" strokeWidth={1.5} />
                                    <span>Wallet Balance</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 bg-yellow-500 dark:bg-yellow-600 rounded-lg">
                                                <Coins className="h-5 w-5 text-white" strokeWidth={1.5} />
                                            </div>
                                            <div>
                                                <p className="font-medium">Gold</p>
                                                <p className="text-sm text-muted-foreground">Available Balance</p>
                                            </div>
                                        </div>
                                        <p className="text-xl font-bold">{walletBalance.gold}mg</p>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 bg-gray-500 dark:bg-gray-600 rounded-lg">
                                                <Award className="h-5 w-5 text-white" strokeWidth={1.5} />
                                            </div>
                                            <div>
                                                <p className="font-medium">Silver</p>
                                                <p className="text-sm text-muted-foreground">Available Balance</p>
                                            </div>
                                        </div>
                                        <p className="text-xl font-bold">{walletBalance.silver}mg</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Important Notice */}
                        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
                            <CardContent className="pt-6">
                                <div className="flex space-x-3">
                                    <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 mt-0.5" strokeWidth={1.5} />
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                                            Important Information
                                        </p>
                                        <p className="text-sm text-orange-700 dark:text-orange-300">
                                            Physical delivery may take 5-7 business days. Minimum redemption is 1000mg for Gold and 5000mg for Silver.
                                            Available balance will be rounded down to whole milli grams. Delivery charges may apply based on location and quantity.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Delivery Address (from the saved profile) */}
                        <Card className={isAddressComplete ? undefined : 'border-red-200 dark:border-red-900/60'}>
                            <CardContent className="pt-6">
                                <div className="flex items-start gap-3">
                                    <MapPin className={`h-5 w-5 mt-0.5 shrink-0 ${isAddressComplete ? 'text-muted-foreground' : 'text-red-600 dark:text-red-400'}`} strokeWidth={1.5} />
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <p className="text-sm font-medium">Delivery Address</p>
                                        {isAddressComplete ? (
                                            <p className="text-sm text-muted-foreground break-words">{formattedAddress}</p>
                                        ) : (
                                            <p className="text-sm text-red-700 dark:text-red-300">
                                                Add your street, area, city and state to claim physical gold or silver.
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        to="/my-account"
                                        state={{ tab: 'update' }}
                                        className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        {isAddressComplete ? 'Edit' : 'Add address'}
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Redemption Cards */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <MetalCard
                                metal="Gold"
                                balance={walletBalance.gold}
                                amount={goldAmount}
                                setAmount={setGoldAmount}
                                color="bg-yellow-500"
                                processingMetal={processingMetal}
                                onRedeem={handleRedeem}
                            />

                            <MetalCard
                                metal="Silver"
                                balance={walletBalance.silver}
                                amount={silverAmount}
                                setAmount={setSilverAmount}
                                color="bg-gray-500"
                                processingMetal={processingMetal}
                                onRedeem={handleRedeem}
                            />
                        </div>
                        {/* <div>&nbsp;</div> */}
                        {/* User Claim  Cards */}
                        {
                            claimHistory?.length > 0 &&
                            <div className="space-y-4">
                                <h2 className="text-2xl font-semibold text-foreground mb-6">Recent Claims</h2>
                                <div className="space-y-4">
                                    {claimHistory.map((claim: any) => (
                                        <UserClaimHistory key={claim._id} order={claim} />
                                    ))}
                                </div>
                            </div>
                        }
                    </div>

                    {/* Confirmation Dialog */}
                    {showConfirmation && pendingRedemption && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                            <div className="bg-background rounded-lg p-6 max-w-md w-full shadow-xl">
                                <h3 className="text-lg font-semibold mb-4">Confirm Redemption</h3>
                                <p className="text-muted-foreground mb-4">
                                    Are you sure you want to redeem {Math.floor(parseFloat(pendingRedemption.amount))}mg of {pendingRedemption.metal}?
                                    This action cannot be undone.
                                </p>
                                <div className="mb-6 rounded-md bg-muted p-3 text-sm">
                                    <p className="font-medium">Delivering to</p>
                                    <p className="text-muted-foreground break-words">{formattedAddress}</p>
                                </div>
                                <div className="flex justify-end space-x-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setShowConfirmation(false);
                                            setPendingRedemption(null);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleConfirmRedeem}
                                        disabled={processingMetal !== null}
                                    >
                                        {processingMetal !== null ? "Processing..." : "Confirm Redemption"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </ResponsiveLayout>
    );
};

export default RedeemMetals;