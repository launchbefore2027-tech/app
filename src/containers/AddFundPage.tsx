import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AmountSelector from '../components/AmountSelector';
import QRCodeDisplay from '../components/QRCodeComponent';
import TransactionForm from '../components/TransactionForm';
import { useToast } from '@/hooks/use-toast';
import ResponsiveLayout from '@/components/layout';
import { useStoreState } from 'easy-peasy';
import { Clock } from 'lucide-react';
import { formatPrice } from '@/utils/GeneralUtils';
import { getPrimaryQRCode, type QRCodeModel } from '@/services/qrCodeService';
import { getImageUrl } from '@/utils/getImageUrl';

const AddFunds: React.FC = () => {
    const [selectedAmount, setSelectedAmount] = useState<number | null>(500);
    const [primaryQRCode, setPrimaryQRCode] = useState<QRCodeModel | null>(null);
    const [qrLoading, setQrLoading] = useState(true);
    const { toast } = useToast();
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