import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ResponsiveLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Calendar,
  IndianRupee,
  Loader2,
  AlertTriangle,
  Clock,
  User,
  Phone,
  FileText
} from "lucide-react";
import { useStoreState } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";
import { getOrderDetailsService, cancelOrderService, type Order } from "@/services/orderService";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";

const OrderDetails: React.FC = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const { toast } = useToast();

  // Store state
  const userInfo = useStoreState((state: any) => state.userInfo);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);

  // Local state
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (orderId) {
      fetchOrderDetails();
    }
  }, [isAuthenticated, orderId, navigate]);

  const fetchOrderDetails = async () => {
    try {
      setIsLoading(true);
      const response = await getOrderDetailsService(orderId!);

      if (response.success) {
        setOrder(response.data);
      }
    } catch (error: any) {
      console.error("Error fetching order details:", error);
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to load order details",
        variant: "destructive",
      });
      navigate("/orders");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancellationReason.trim()) {
      toast({
        title: "Cancellation Reason Required",
        description: "Please provide a reason for cancellation",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsCancelling(true);
      await cancelOrderService(orderId!, userInfo._id, cancellationReason);

      toast({
        title: "Order Cancelled",
        description: "Your order has been cancelled successfully",
      });

      // Refresh order details
      fetchOrderDetails();
      setCancellationReason("");
    } catch (error: any) {
      console.error("Error cancelling order:", error);
      toast({
        title: "Cancellation Failed",
        description: error?.response?.data?.message || "Failed to cancel order",
        variant: "destructive",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      INITIATED: "bg-blue-500",
      APPROVED: "bg-green-500",
      PAYMENT_PENDING: "bg-yellow-500",
      PAYMENT_VERIFIED: "bg-teal-500",
      READY_FOR_DELIVERY: "bg-indigo-500",
      OUT_FOR_DELIVERY: "bg-purple-500",
      DELIVERED: "bg-green-600",
      CANCELLED: "bg-red-500",
    };
    return statusColors[status] || "bg-gray-500";
  };

  const getStatusLabel = (status: string) => {
    const statusLabels: Record<string, string> = {
      INITIATED: "Initiated",
      APPROVED: "Approved",
      PAYMENT_PENDING: "Payment Pending",
      PAYMENT_VERIFIED: "Payment Verified",
      READY_FOR_DELIVERY: "Ready for Delivery",
      OUT_FOR_DELIVERY: "Out for Delivery",
      DELIVERED: "Delivered",
      CANCELLED: "Cancelled",
    };
    return statusLabels[status] || status;
  };

  const canCancelOrder = (status: string) => {
    return ["INITIATED", "APPROVED", "PAYMENT_PENDING"].includes(status);
  };

  const canMakePayment = (status: string) => {
    return status === "APPROVED" || (status === "PAYMENT_PENDING" && !order?.payment?.transactionId);
  };

  const hasPaymentPending = (status: string) => {
    return status === "PAYMENT_PENDING" && order?.payment?.transactionId;
  };

  const handleMakePayment = () => {
    navigate(`/orders/${orderId}/payment`);
  };

  if (isLoading) {
    return (
      <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
        <div>
          <div className="container max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" strokeWidth={1.5} />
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
          <div className="container max-w-4xl mx-auto px-4 py-6">
            <Card className="border-destructive">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <AlertTriangle className="h-16 w-16 text-destructive mb-4" strokeWidth={1.5} />
                <h3 className="text-lg font-semibold mb-2">Order Not Found</h3>
                <Button onClick={() => navigate("/orders")}>
                  Back to Orders
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </ResponsiveLayout>
    );
  }

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div>
        <div className="container max-w-4xl mx-auto px-4 py-6 md:py-8">
          {/* Header */}
          <div className="mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/orders")}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={1.5} />
              Back to Orders
            </Button>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                  <Package className="h-7 w-7 md:h-8 md:w-8 text-gray-700 dark:text-gray-300" strokeWidth={1.5} />
                  {order.orderId}
                </h1>
                <p className="text-muted-foreground mt-1 flex items-center gap-1">
                  <Calendar className="h-4 w-4" strokeWidth={1.5} />
                  Placed on {formatDate(order.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge className={`${getStatusColor(order.status)} text-white`}>
                  {getStatusLabel(order.status)}
                </Badge>
                {order.payment && order.payment.status && (
                  <Badge variant="outline" className={`${order.payment.status === 'PENDING' ? 'border-yellow-500 text-yellow-600' : order.payment.status === 'VERIFIED' ? 'border-green-500 text-green-600' : 'border-gray-500'}`}>
                    Payment: {order.payment.status}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Separator className="mb-6" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Items */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Order Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {order.items.map((item, index) => (
                      <div key={index}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-base">
                              {item.productType}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              Weight: {item.weight}g × Quantity: {item.quantity}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Price per gram: {formatPrice(item.pricePerGram)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">
                              {formatPrice(item.totalAmount)}
                            </p>
                          </div>
                        </div>
                        {index < order.items.length - 1 && <Separator className="mt-4" />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Delivery Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <User className="h-4 w-4 mt-1 text-muted-foreground" strokeWidth={1.5} />
                      <div>
                        <p className="font-semibold">{order.deliveryAddress.fullName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="h-4 w-4 mt-1 text-muted-foreground" strokeWidth={1.5} />
                      <p>{order.deliveryAddress.phoneNumber}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-1 text-muted-foreground" strokeWidth={1.5} />
                      <div>
                        <p>{order.deliveryAddress.addressLine1}</p>
                        {order.deliveryAddress.addressLine2 && (
                          <p>{order.deliveryAddress.addressLine2}</p>
                        )}
                        <p>
                          {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                        </p>
                        <p>{order.deliveryAddress.country}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Order Notes */}
              {order.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                      Order Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{order.notes}</p>
                  </CardContent>
                </Card>
              )}

              {/* Cancellation Info */}
              {order.status === "CANCELLED" && order.cancellationReason && (
                <Card className="border-destructive">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-destructive">
                      <AlertTriangle className="h-5 w-5" strokeWidth={1.5} />
                      Cancellation Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{order.cancellationReason}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Summary & Actions */}
            <div className="space-y-6">
              {/* Order Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (3%)</span>
                    <span>{formatPrice(order.tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Delivery Charge</span>
                    <span>
                      {order.deliveryCharge === 0 ? (
                        <span className="text-green-600 font-semibold">FREE</span>
                      ) : (
                        formatPrice(order.deliveryCharge)
                      )}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatPrice(order.discount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="flex items-center">
                      <IndianRupee className="h-5 w-5" strokeWidth={1.5} />
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Payment Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Payment Method</span>
                    <span className="font-semibold">{order.payment?.method || "QR_CODE"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Payment Status</span>
                    <Badge variant="outline" className="text-xs">
                      {order.payment?.status || "PENDING"}
                    </Badge>
                  </div>
                  {order.payment?.transactionId && (
                    <div className="flex justify-between text-sm">
                      <span>Transaction ID</span>
                      <span className="font-mono text-xs">{order.payment.transactionId}</span>
                    </div>
                  )}
                  {order.payment?.status === "PENDING" && (
                    <div className="pt-2">
                      <p className="text-xs text-muted-foreground">
                        Please complete the payment to proceed with your order.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="space-y-3">
                {canMakePayment(order.status) && (
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={handleMakePayment}
                  >
                    <CreditCard className="h-4 w-4 mr-2" strokeWidth={1.5} />
                    Make Payment
                  </Button>
                )}

                {hasPaymentPending(order.status) && (
                  <div className="w-full p-4 bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" strokeWidth={1.5} />
                      <span className="font-medium text-yellow-800 dark:text-yellow-200">Payment Submitted</span>
                    </div>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Your payment details are being verified. You will be notified once confirmed.
                    </p>
                    <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                      Transaction ID: {order?.payment?.transactionId}
                    </p>
                  </div>
                )}

                {canCancelOrder(order.status) && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full">
                        Cancel Order
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Order</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to cancel this order? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="py-4">
                        <label className="text-sm font-medium mb-2 block">
                          Reason for cancellation <span className="text-destructive">*</span>
                        </label>
                        <Textarea
                          placeholder="Please provide a reason for cancelling this order"
                          value={cancellationReason}
                          onChange={(e) => setCancellationReason(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep Order</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleCancelOrder}
                          disabled={isCancelling || !cancellationReason.trim()}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          {isCancelling ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Cancelling...
                            </>
                          ) : (
                            "Confirm Cancellation"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/orders")}
                >
                  View All Orders
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate("/")}
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default OrderDetails;
