import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AmountSelector from '../components/AmountSelector';
import QRCodeDisplay from '../components/QRCodeComponent';
import TransactionForm from '../components/TransactionForm';
import { useToast } from '@/hooks/use-toast';
import ResponsiveLayout from '@/components/layout';
import { useStoreState } from 'easy-peasy';
import { Clock, CreditCard, Loader2 } from 'lucide-react';
import { formatPrice } from '@/utils/GeneralUtils';
import { getPrimaryQRCode, type QRCodeModel } from '@/services/qrCodeService';
import { getImageUrl } from '@/utils/getImageUrl';
import { createDeposit, getDepositStatus } from '@/services/paymentService';
import { loadUserDetails } from '@/lib/userDetails';

const AddFunds: React.FC = () => {
    const [selectedAmount, setSelectedAmount] = useState<number | null>(500);
    const [primaryQRCode, setPrimaryQRCode] = useState<QRCodeModel | null>(null);
    const [qrLoading, setQrLoading] = useState(true);
    const [creatingOrder, setCreatingOrder] = useState(false);
    const [pendingOrder, setPendingOrder] = useState<{ merchantOrderNo: string; cashierUrl: string } | null>(null);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const { toast } = useToast();
    const userInfo = useStoreState((state) => (state as any).userInfo);
    // const appMetadata = useStoreState((state: any) => state.appMetaDataInfo);
    const predefinedAmounts = [100, 200, 500, 1000, 2000, 5000];
    const upiId = primaryQRCode?.upi_id || "uplid@newid.icici";
    const accountHolderName = primaryQRCode?.account_holder_name || "";
    const adminName = primaryQRCode?.admin_name || "";

    useEffect(() => {
        const fetchPrimaryQRCode = async () => {
            try {
                setQrLoading(true);
                const response = await getPrimaryQRCode();
                if (response?.success) {
                    setPrimaryQRCode(response.data);
                }
            } catch (error) {
                console.error('Error fetching primary QR code:', error);
                toast({
                    title: "Info",
                    description: "Using default payment QR code",
                });
            } finally {
                setQrLoading(false);
            }
        };

        fetchPrimaryQRCode();
    }, []);

    const handleAmountSelect = (amount: number) => {
        setSelectedAmount(amount);
    };

    const handleQRClick = () => {
        if (!selectedAmount) return;

        // Generate UPI deep link for Google Pay/PhonePe
        const upiUrl = `upi://pay?pa=${upiId}&am=${selectedAmount}&cu=INR&tn=Add%20Funds%20to%20Wallet`;

        // Try to open the UPI app
        window.open(upiUrl, '_blank');

        toast({
            title: "Opening Payment App",
            description: "Complete the payment and enter the transaction ID below",
        });
    };

    const stopPolling = () => {
        if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
        }
    };

    useEffect(() => stopPolling, []);

    const refreshWallet = async () => {
        try {
            if (!userInfo?.user_id) return;
            await loadUserDetails(userInfo.user_id, { force: true });
        } catch (err) {
            console.error('Error refreshing wallet:', err);
        }
    };

    const handlePaymentSuccess = async () => {
        setPendingOrder(null);
        await refreshWallet();
        toast({
            title: 'Payment Successful',
            description: 'Your wallet has been credited!',
        });
    };

    const handlePaymentFailure = (status: string) => {
        setPendingOrder(null);
        toast({
            title: 'Payment Failed',
            description: `Payment ${status === 'EXPIRED' ? 'expired' : 'failed'}. Please try again.`,
            variant: 'destructive',
        });
    };

    const startPolling = (merchantOrderNo: string) => {
        stopPolling();
        const startedAt = Date.now();
        pollRef.current = setInterval(async () => {
            if (Date.now() - startedAt > 5 * 60 * 1000) {
                stopPolling();
                setPendingOrder(null);
                return;
            }
            try {
                const res = await getDepositStatus(merchantOrderNo);
                const status = res?.data?.status;
                if (status === 'SUCCESS') {
                    stopPolling();
                    handlePaymentSuccess();
                } else if (status === 'FAILED' || status === 'EXPIRED') {
                    stopPolling();
                    handlePaymentFailure(status);
                }
            } catch {
                // Keep polling — transient network errors shouldn't abort tracking
            }
        }, 4000);
    };

    const handlePayOnline = async () => {
        if (!selectedAmount || creatingOrder) return;
        setCreatingOrder(true);
        try {
            const res = await createDeposit(selectedAmount);
            const data = res?.data;
            if (!data?.cashierUrl || !data?.merchantOrderNo) {
                throw new Error(res?.message || 'Payment gateway returned an invalid response');
            }
            setPendingOrder({ merchantOrderNo: data.merchantOrderNo, cashierUrl: data.cashierUrl });
            window.open(data.cashierUrl, '_blank');
            startPolling(data.merchantOrderNo);
            toast({
                title: 'Payment Window Opened',
                description: 'Complete the payment — your wallet credits automatically.',
            });
        } catch (error: any) {
            toast({
                title: 'Failed',
                description: error?.response?.data?.message || error?.message || 'Could not start payment. Try again.',
                variant: 'destructive',
            });
        } finally {
            setCreatingOrder(false);
        }
    };

    const handleTransactionSubmit = (transactionId: string) => {
        console.log('Transaction submitted:', {
            amount: selectedAmount,
            transactionId,
            timestamp: new Date().toISOString()
        });

        // Reset the form
        setSelectedAmount(null);
    };

    return (
        <ResponsiveLayout contentHeight='max-h-[calc(100dvh-130px)]'>
            <div>
                <div className="min-h-screen bg-background p-4">
                    <div className="max-w-md mx-auto">
                        <Card className="w-full">
                            <CardHeader className="text-center">
                                <CardTitle className="text-xl font-semibold text-foreground">
                                    Add Fund to wallet
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="space-y-6">
                                <AmountSelector
                                    amounts={predefinedAmounts}
                                    selectedAmount={selectedAmount}
                                    onAmountSelect={handleAmountSelect}
                                />
                                {selectedAmount && (
                                    <>
                                        {/* Payment gateway — primary, instant credit */}
                                        {pendingOrder ? (
                                            <div className="border border-primary/30 rounded-lg p-4 space-y-3 text-center">
                                                <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                                                <p className="text-sm font-medium">Waiting for payment confirmation…</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Complete the payment in the opened window. Your wallet credits automatically — you can close this page.
                                                </p>
                                                <div className="flex gap-2 justify-center">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => window.open(pendingOrder.cashierUrl, '_blank')}
                                                    >
                                                        Reopen Payment Window
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => { stopPolling(); setPendingOrder(null); }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <Button
                                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                                                onClick={handlePayOnline}
                                                disabled={creatingOrder}
                                            >
                                                {creatingOrder ? (
                                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                                ) : (
                                                    <CreditCard className="h-4 w-4 mr-2" />
                                                )}
                                                Pay {formatPrice(selectedAmount)} Online — UPI / Cards
                                            </Button>
                                        )}

                                        <div className="flex items-center gap-3">
                                            <div className="h-px bg-border flex-1" />
                                            <span className="text-xs text-muted-foreground">or pay manually</span>
                                            <div className="h-px bg-border flex-1" />
                                        </div>

                                        {qrLoading ? (
                                            <div className="flex justify-center py-8">
                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                            </div>
                                        ) : (
                                            <QRCodeDisplay
                                                amount={selectedAmount}
                                                accountHolderName={accountHolderName}
                                                upiId={upiId}
                                                onQRClick={handleQRClick}
                                                qrCodeUrl={primaryQRCode ? getImageUrl(primaryQRCode.image_path) : undefined}
                                            />
                                        )}
                                        {/* Payment Instructions */}
                                        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                            <div className="flex items-start gap-3">
                                                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                                <div className="space-y-2">
                                                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Payment Instructions</h4>
                                                    <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                                                        <p>1. Scan QR code with your UPI app</p>
                                                        <p>2. Complete the payment of {formatPrice(selectedAmount)}</p>
                                                        <p>3. Enter your transaction ID below</p>
                                                        <p>4. Please check your amount wallet</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <TransactionForm
                                            amount={selectedAmount}
                                            onSubmit={handleTransactionSubmit}
                                            upiId={upiId}
                                            accountHolderName={accountHolderName}
                                            adminName={adminName}
                                        />
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </ResponsiveLayout>
    );
};

export default AddFunds;