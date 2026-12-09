import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, CreditCard, QrCode, Clock } from 'lucide-react';
import ResponsiveLayout from '@/components/layout';
import { getOrderDetailsService, updatePaymentDetailsService } from '@/services/orderService';
import { useStoreState } from 'easy-peasy';
import type { Order } from '@/services/orderService';
import { formatPrice } from '@/utils/GeneralUtils';
import QRCodeDisplay from '@/components/QRCodeComponent';
import { getPrimaryQRCode, QRCodeModel } from '@/services/qrCodeService';
import { getImageUrl } from '@/utils/getImageUrl';

const OrderPayment: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const userInfo = useStoreState((state: any) => state.userInfo);

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [transactionId, setTransactionId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [primaryQRCode, setPrimaryQRCode] = useState<QRCodeModel | null>(null);

    // const appMetadata = useStoreState((state: any) => state.appMetaDataInfo);
    // const upiId = appMetadata?.upi_id || "uplid@newid.icici";
    // const accountName = appMetadata?.name;
    const upiId = primaryQRCode?.upi_id || "uplid@newid.icici";
    const accountHolderName = primaryQRCode?.account_holder_name || "";

    useEffect(() => {
        const fetchPrimaryQRCode = async () => {
            try {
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
            }
        };

        fetchPrimaryQRCode();
    }, []);

    useEffect(() => {
        if (!userInfo || !orderId) {
            navigate('/orders');
            return;
        }
        fetchOrderDetails();
    }, [orderId, userInfo, navigate]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            const response = await getOrderDetailsService(orderId!);

            if (response.success && response.data) {
                setOrder(response.data);

                // Check if order is in correct status for payment
                if (!['APPROVED', 'PAYMENT_PENDING'].includes(response.data.status)) {
                    toast({
                        title: "Payment Not Available",
                        description: "This order is not ready for payment or payment has already been completed.",
                        variant: "destructive",
                    });
                    navigate(`/orders/${orderId}`);
                }
            }
        } catch (error: any) {
            console.error("Error fetching order details:", error);
            toast({
                title: "Error",
                description: error?.response?.data?.message || "Failed to load order details",
                variant: "destructive",
            });
            navigate('/orders');
        } finally {
            setLoading(false);
        }
    };

    const handleQRClick = () => {
        if (!order?.payment?.qrCodeData) return;

        // Open UPI app with payment details
        window.open(order.payment.qrCodeData, '_blank');

        toast({
            title: "Opening Payment App",
            description: "Complete the payment and enter the transaction ID below",
        });
    };

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!transactionId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a valid transaction ID",
                variant: "destructive",
            });
            return;
        }

        if (!order) return;

        try {
            setIsSubmitting(true);

            const paymentDetails = {
                transactionId: transactionId.trim(),
                paymentDate: new Date()
            };

            const response = await updatePaymentDetailsService(order.orderId, paymentDetails);

            if (response.success) {
                toast({
                    title: "Payment Submitted",
                    description: "Your payment details have been submitted for verification. You will be notified once verified.",
                });

                // Navigate back to order details
                navigate(`/orders/${orderId}`);
            }

        } catch (error: any) {
            console.error('Error submitting payment:', error);
            toast({
                title: "Error",
                description: error?.response?.data?.message || "Failed to submit payment details",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };



    if (loading) {
        return (
            <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
                <div>
                    <div className="min-h-screen bg-background p-4">
                        <div className="max-w-md mx-auto">
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </ResponsiveLayout>
        );
    }

    if (!order) {
        return (
            <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
                <div>
                    <div className="min-h-screen bg-background p-4">
                        <div className="max-w-md mx-auto">
                            <Card>
                                <CardContent className="p-6 text-center">
                                    <p>Order not found</p>
                                    <Button
                                        onClick={() => navigate('/orders')}
                                        className="mt-4"
                                    >
                                        Back to Orders
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </ResponsiveLayout>
        );
    }

    return (
        <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
            <div>
                <div className="min-h-screen bg-background p-4">
                    <div className="max-w-md mx-auto space-y-4">

                        {/* Header */}
                        <div className="flex items-center gap-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/orders/${orderId}`)}
                            >
                                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                            </Button>
                            <h1 className="text-lg font-semibold">Make Payment</h1>
                        </div>

                        {/* Order Summary Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <CreditCard className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                                    Order Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span>Order ID</span>
                                    <span className="font-mono text-xs">{order.orderId}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Status</span>
                                    <Badge variant="outline" className="text-xs">
                                        {order.status === 'APPROVED' ? 'Payment Pending' : order.status.replace('_', ' ')}
                                    </Badge>
                                </div>
                                <div className="flex justify-between text-sm font-medium">
                                    <span>Total Amount</span>
                                    <span className="text-lg font-bold text-primary">
                                        {formatPrice(order.totalAmount)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Payment Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <QrCode className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                                    Payment Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">

                                {/* QR Code Display */}
                                {order.payment?.qrCodeData && (
                                    <div className="flex flex-col items-center">
                                        <QRCodeDisplay
                                            amount={order.totalAmount}
                                            accountHolderName={accountHolderName}
                                            upiId={upiId}
                                            onQRClick={handleQRClick}
                                            qrCodeUrl={primaryQRCode ? getImageUrl(primaryQRCode.image_path) : undefined}
                                        />
                                    </div>
                                )}

                                {/* Payment Instructions */}
                                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 !mt-0">
                                    <div className="flex items-start gap-3">
                                        <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                                        <div className="space-y-2">
                                            <h4 className="font-medium text-blue-900 dark:text-blue-200">Payment Instructions</h4>
                                            <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                                                <p>1. Scan QR code with your UPI app</p>
                                                <p>2. Complete the payment of {formatPrice(order.totalAmount)}</p>
                                                <p>3. Enter your transaction ID below</p>
                                                <p>4. Wait for admin verification</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Transaction Form */}
                                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="transactionId">UPI Transaction ID</Label>
                                        <Input
                                            id="transactionId"
                                            type="text"
                                            placeholder="Enter your transaction ID"
                                            value={transactionId}
                                            onChange={(e) => setTransactionId(e.target.value)}
                                            className="w-full"
                                            required
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            You can find this in your UPI app's transaction history
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                                        disabled={isSubmitting || !transactionId.trim()}
                                    >
                                        {isSubmitting ? 'Submitting...' : 'Submit Payment Details'}
                                    </Button>
                                </form>

                            </CardContent>
                        </Card>

                        {/* Status Note */}
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-center text-sm text-muted-foreground">
                                    <p>
                                        After submitting, your payment will be verified by our team.
                                        You'll receive a notification once verified.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                    </div>
                </div>
            </div>
        </ResponsiveLayout>
    );
};

export default OrderPayment;