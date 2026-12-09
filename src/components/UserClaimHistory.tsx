import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Package, MapPin, Calendar, User, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeliveryAddress {
    street: string;
    area: string;
    city: string;
    state: string;
    country: string;
}

interface OrderData {
    _id: string;
    user_id: string;
    metal_type: string;
    amount: number;
    status: "pending" | "completed" | "cancelled";
    delivery_address: DeliveryAddress;
    tracking_id: string | null;
    notes: string;
    created_by: string;
    updated_by: string;
    created_at: string;
    updated_at: string;
    __v: number;
}

interface OrderCardProps {
    order: OrderData;
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getStatusColor = (status: string) => {
    switch (status) {
        case "pending":
            return "bg-status-pending text-status-pending-foreground";
        case "completed":
            return "bg-status-completed text-status-completed-foreground";
        case "processing":
            return "bg-status-processing text-status-processing-foreground";
        case "cancelled":
            return "bg-status-cancelled text-status-cancelled-foreground";
        case "failed":
            return "bg-status-failed text-status-failed-foreground";
        default:
            return "bg-muted text-muted-foreground";
    }
};

const UserClaimHistory = ({ order }: OrderCardProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <Card
            className="w-full overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer border-border/50"
            style={{ boxShadow: 'var(--shadow-card)' }}
            onClick={toggleExpanded}
        >
            {/* Collapsed View - Always Visible */}
            <div className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Package className="h-5 w-5 text-primary" strokeWidth={1.5} />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                                <h3 className="font-semibold text-foreground">
                                    {order.metal_type.charAt(0).toUpperCase() + order.metal_type.slice(1)} Order
                                </h3>
                                <Badge className={cn("capitalize font-medium", getStatusColor(order.status))}>
                                    {order.status}
                                </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {order.amount.toLocaleString()} mg • {order.delivery_address.city}
                            </p>
                        </div>
                    </div>

                    <ChevronDown
                        className={cn(
                            "h-5 w-5 text-muted-foreground transition-transform duration-300",
                            isExpanded && "rotate-180"
                        )}
                        strokeWidth={1.5}
                    />
                </div>

                {/* Expanded View - Conditionally Visible */}
                <div
                    className={cn(
                        "overflow-hidden transition-all duration-300 ease-in-out",
                        isExpanded ? "max-h-96 opacity-100 mt-6" : "max-h-0 opacity-0"
                    )}
                >
                    <div className="space-y-4 pt-4 border-t border-border/50">
                        {/* Order Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div className="flex items-center space-x-2 text-sm">
                                    <Hash className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    <span className="text-muted-foreground">Order ID:</span>
                                    <code className="text-foreground font-mono text-xs bg-muted px-2 py-1 rounded">
                                        {order._id}
                                    </code>
                                </div>

                                <div className="flex items-center space-x-2 text-sm">
                                    <User className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    <span className="text-muted-foreground">User:</span>
                                    <code className="text-foreground font-mono text-xs bg-muted px-2 py-1 rounded">
                                        {order.user_id.slice(-8)}
                                    </code>
                                </div>

                                <div className="flex items-center space-x-2 text-sm">
                                    <Calendar className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                                    <span className="text-muted-foreground">Created:</span>
                                    <span className="text-foreground">{formatDate(order.created_at)}</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-start space-x-2 text-sm">
                                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" strokeWidth={1.5} />
                                    <div>
                                        <span className="text-muted-foreground">Delivery Address:</span>
                                        <div className="text-foreground mt-1 leading-relaxed">
                                            {order.delivery_address.street}
                                            {order.delivery_address.area && (
                                                <><br />{order.delivery_address.area}</>
                                            )}
                                            <br />
                                            {order.delivery_address.city}, {order.delivery_address.state}
                                            {order.delivery_address.country && (
                                                <><br />{order.delivery_address.country}</>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Additional Info */}
                        {(order.tracking_id || order.notes) && (
                            <div className="pt-3 border-t border-border/30">
                                {order.tracking_id && (
                                    <div className="mb-2">
                                        <span className="text-sm text-muted-foreground">Tracking ID: </span>
                                        <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                                            {order.tracking_id}
                                        </code>
                                    </div>
                                )}
                                {order.notes && (
                                    <div>
                                        <span className="text-sm text-muted-foreground">Notes: </span>
                                        <span className="text-sm text-foreground">{order.notes}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default UserClaimHistory;