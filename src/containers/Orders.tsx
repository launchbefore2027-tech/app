import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ResponsiveLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Package,
  Calendar,
  IndianRupee,
  Eye,
  ShoppingBag,
  Loader2
} from "lucide-react";
import { useStoreState } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";
import { getUserOrdersService, type Order } from "@/services/orderService";

const Orders: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Store state
  const userInfo = useStoreState((state: any) => state.userInfo);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);

  // Local state
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!userInfo) {
      return;
    }

    fetchOrders();
    // Keyed on the user id: wallet refreshes replace the userInfo object and
    // shouldn't refetch the order list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, navigate, userInfo?._id]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await getUserOrdersService(userInfo._id);

      if (response.success && response.data) {
        // Backend returns { success, data: { orders, totalPages, currentPage, totalOrders } }
        setOrders(response.data.orders || []);
      }
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to load orders",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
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

  const getPaymentStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-yellow-500",
      COMPLETED: "bg-green-500",
      FAILED: "bg-red-500",
      VERIFIED: "bg-teal-500",
    };
    return colors[status] || "bg-gray-500";
  };


  console.log(orders);
  const filteredOrders = orders.filter((order) => {
    if (filter === "ALL") return true;
    return order.status === filter;
  });

  const filterOptions = [
    { value: "ALL", label: "All Orders" },
    { value: "INITIATED", label: "Initiated" },
    { value: "APPROVED", label: "Approved" },
    { value: "PAYMENT_PENDING", label: "Payment Pending" },
    { value: "PAYMENT_VERIFIED", label: "Payment Verified" },
    { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div>
        <div className="container max-w-6xl mx-auto px-4 py-6 md:py-8">
          {/* Order Count */}
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 text-foreground">
              <Package className="h-7 w-7 md:h-8 md:w-8 text-gray-700 dark:text-gray-300" strokeWidth={1.5} />
              My Orders
            </h1>
            <p className="text-muted-foreground mt-1">
              Track and manage your orders
            </p>
          </div>

          {/* Filter Buttons */}
          <div className="mb-6 flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={filter === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(option.value)}
                className="text-xs"
              >
                {option.label}
              </Button>
            ))}
          </div>

          <Separator className="mb-6" />

          {!isLoading && filteredOrders.length > 0 && (
            <div className="mb-6 text-center">
              <p className="text-sm text-muted-foreground">
                Showing {filteredOrders.length}{" "}
                {filteredOrders.length === 1 ? "order" : "orders"}
                {filter !== "ALL" && ` (Filtered by: ${getStatusLabel(filter)})`}
              </p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" strokeWidth={1.5} />
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredOrders.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" strokeWidth={1.5} />
                <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {filter === "ALL"
                    ? "You haven't placed any orders yet"
                    : `No orders with status: ${getStatusLabel(filter)}`}
                </p>
                <Button onClick={() => navigate("/")}>
                  Start Shopping
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Orders Grid */}
          {!isLoading && filteredOrders.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredOrders.map((order) => (
                <Card
                  key={order._id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/orders/${order.orderId}`)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                          <Package className="h-4 w-4 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                          {order.orderId}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Calendar className="h-3 w-3" strokeWidth={1.5} />
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <Eye className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Order Items Summary */}
                    <div>
                      <p className="text-sm font-medium mb-1">Items:</p>
                      <div className="space-y-1">
                        {order.items.slice(0, 2).map((item, index) => (
                          <div
                            key={index}
                            className="text-xs text-muted-foreground flex justify-between"
                          >
                            <span>
                              {item.productType} {item.weight}g x {item.quantity}
                            </span>
                            <span>{formatPrice(item.totalAmount)}</span>
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <p className="text-xs text-muted-foreground italic">
                            +{order.items.length - 2} more items
                          </p>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Total Amount */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Total Amount:</span>
                      <span className="text-base font-bold flex items-center">
                        <IndianRupee className="h-4 w-4" strokeWidth={1.5} />
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>

                    {/* Status Badges */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge className={`${getStatusColor(order.status)} text-white text-xs`}>
                        {getStatusLabel(order.status)}
                      </Badge>
                      {order.payment && order.payment.status && (
                        <Badge
                          variant="outline"
                          className={`${getPaymentStatusColor(order.payment.status)} text-white text-xs border-none`}
                        >
                          {order.payment.status}
                        </Badge>
                      )}
                    </div>

                    {/* View Details Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/orders/${order.orderId}`);
                      }}
                    >
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default Orders;
