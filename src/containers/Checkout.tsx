import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ResponsiveLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, MapPin, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react";
import { useStoreState, useStoreActions } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";
import { createOrderService } from "@/services/orderService";

interface DeliveryAddress {
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Store state
  const cart = useStoreState((state: any) => state.cart);
  const userInfo = useStoreState((state: any) => state.userInfo);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);

  // Store actions
  const clearCartAsync = useStoreActions((actions: any) => actions.clearCartAsync);

  // Local state
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderNotes, setOrderNotes] = useState("");
  const [useProfileAddress, setUseProfileAddress] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>({
    fullName: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  // Load user address from profile
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to proceed with checkout.",
        variant: "destructive",
      });
      navigate("/auth/login");
      return;
    }

    if (cart.items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Your cart is empty. Add items before checkout.",
        variant: "destructive",
      });
      navigate("/");
      return;
    }

    // Note: User can manually fill delivery address or we can add address management to profile
  }, [isAuthenticated, cart.items.length, navigate, toast]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const calculateOrderSummary = () => {
    const subtotal = cart.totalAmount || 0;
    const tax = subtotal * 0.03; // 3% tax
    const deliveryCharge = subtotal > 50000 ? 0 : 200; // Free delivery above ₹50k
    const total = subtotal + tax + deliveryCharge;

    return { subtotal, tax, deliveryCharge, total };
  };

  const { subtotal, tax, deliveryCharge, total } = calculateOrderSummary();

  const isAddressComplete = () => {
    return (
      deliveryAddress.fullName.trim() !== "" &&
      deliveryAddress.phoneNumber.trim() !== "" &&
      deliveryAddress.addressLine1.trim() !== "" &&
      deliveryAddress.city.trim() !== "" &&
      deliveryAddress.state.trim() !== "" &&
      deliveryAddress.pincode.trim() !== ""
    );
  };

  const handleAddressChange = (field: keyof DeliveryAddress, value: string) => {
    setDeliveryAddress((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUseProfileAddress = (checked: boolean) => {
    setUseProfileAddress(checked);

    if (checked && userInfo) {
      // Map user profile address to delivery address format
      setDeliveryAddress({
        fullName: userInfo.fullName || "",
        phoneNumber: userInfo.mobile_number || "",
        addressLine1: userInfo.address?.street || "",
        addressLine2: userInfo.address?.area || "",
        city: userInfo.address?.city || "",
        state: userInfo.address?.state || "",
        pincode: "", // User model doesn't have pincode, user needs to add it
        country: userInfo.address?.country || userInfo.address?.county || "India",
      });
    } else {
      // Clear the form when unchecked
      setDeliveryAddress({
        fullName: "",
        phoneNumber: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
        country: "India",
      });
    }
  };

  const handlePlaceOrder = async () => {
    if (!isAddressComplete()) {
      toast({
        title: "Incomplete Address",
        description: "Please fill in all required address fields (Full Name, Phone, Address, City, State, Pincode).",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Create order via API
      const orderData = {
        userId: userInfo._id,
        deliveryAddress: deliveryAddress,
        notes: orderNotes,
      };

      // Call order creation API
      await createOrderService(orderData);

      // Clear cart after successful order
      await clearCartAsync(userInfo._id);

      toast({
        title: "Order Placed Successfully! 🎉",
        description: "Your order has been placed and is being processed.",
      });

      // Navigate to orders page
      navigate("/orders");
    } catch (error: unknown) {
      console.error("Order placement error:", error);
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Unable to place order. Please try again.";
      toast({
        title: "Order Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div>
        <div className="container mx-auto px-4 py-4 md:py-8 max-w-6xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate("/cart")}
              className="flex items-center gap-2"
              size="sm"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Back to Cart</span>
              <span className="sm:hidden">Back</span>
            </Button>
            <h1 className="text-xl md:text-2xl font-bold">Checkout</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Left Section - Address & Notes */}
            <div className="lg:col-span-2 space-y-4 md:space-y-6">
              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Delivery Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Checkbox to use profile address */}
                  <div className="flex items-center space-x-2 pb-2 border-b">
                    <Checkbox
                      id="useProfile"
                      checked={useProfileAddress}
                      onCheckedChange={handleUseProfileAddress}
                    />
                    <label
                      htmlFor="useProfile"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      Use my profile address
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName">
                        Full Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="fullName"
                        placeholder="Your Full Name"
                        value={deliveryAddress.fullName}
                        onChange={(e) => handleAddressChange("fullName", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phoneNumber">
                        Phone Number <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="phoneNumber"
                        placeholder="10-digit mobile number"
                        value={deliveryAddress.phoneNumber}
                        onChange={(e) => handleAddressChange("phoneNumber", e.target.value)}
                        className="mt-1"
                        maxLength={10}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="addressLine1">
                        Address Line 1 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="addressLine1"
                        placeholder="House/Flat No., Building Name, Street"
                        value={deliveryAddress.addressLine1}
                        onChange={(e) => handleAddressChange("addressLine1", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="addressLine2">Address Line 2</Label>
                      <Input
                        id="addressLine2"
                        placeholder="Area, Locality, Landmark (optional)"
                        value={deliveryAddress.addressLine2}
                        onChange={(e) => handleAddressChange("addressLine2", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="city">
                        City <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="city"
                        placeholder="City"
                        value={deliveryAddress.city}
                        onChange={(e) => handleAddressChange("city", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="state">
                        State <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="state"
                        placeholder="State"
                        value={deliveryAddress.state}
                        onChange={(e) => handleAddressChange("state", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="pincode">
                        Pincode <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="pincode"
                        placeholder="6-digit pincode"
                        value={deliveryAddress.pincode}
                        onChange={(e) => handleAddressChange("pincode", e.target.value)}
                        className="mt-1"
                        maxLength={6}
                      />
                    </div>

                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        placeholder="Country"
                        value={deliveryAddress.country}
                        onChange={(e) => handleAddressChange("country", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="text-sm text-muted-foreground">
                      Need to update your profile address?{" "}
                      <Button
                        variant="link"
                        className="p-0 h-auto text-primary"
                        onClick={() => navigate("/update-profile")}
                      >
                        Go to Profile
                      </Button>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Order Notes */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Order Notes (Optional)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Add any special instructions for delivery..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </CardContent>
              </Card>

              {/* Order Items Preview - Mobile Only */}
              <Card className="lg:hidden">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ShoppingBag className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Order Items ({cart.totalItems})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {cart.items.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${item.productType === "GOLD"
                            ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                        >
                          {item.productType === "GOLD" ? "Au" : "Ag"}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.weight}g × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-sm">{formatPrice(item.totalPrice)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Right Section - Order Summary */}
            <div className="lg:col-span-1">
              <Card className="lg:sticky lg:top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CreditCard className="h-5 w-5 text-gray-600 dark:text-gray-400" strokeWidth={1.5} />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Desktop Order Items */}
                  <div className="hidden lg:block space-y-2 pb-4 border-b">
                    <p className="text-sm font-medium mb-3">Items ({cart.totalItems})</p>
                    {cart.items.map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${item.productType === "GOLD"
                              ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                              }`}
                          >
                            {item.productType === "GOLD" ? "Au" : "Ag"}
                          </div>
                          <span className="text-muted-foreground">
                            {item.weight}g × {item.quantity}
                          </span>
                        </div>
                        <span>{formatPrice(item.totalPrice)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Price Breakdown */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span>Tax (3%)</span>
                      <span>{formatPrice(tax)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span>Delivery Charge</span>
                      <span className={deliveryCharge === 0 ? "text-green-600 font-medium" : ""}>
                        {deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)}
                      </span>
                    </div>

                    {deliveryCharge === 0 && (
                      <p className="text-xs text-green-600">
                        🎉 You've qualified for free delivery!
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handlePlaceOrder}
                    disabled={isProcessing || !isAddressComplete()}
                  >
                    {isProcessing ? (
                      <>Processing...</>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" strokeWidth={1.5} />
                        Place Order
                      </>
                    )}
                  </Button>

                  <div className="space-y-2 pt-2">
                    <p className="text-xs text-muted-foreground text-center">
                      By placing this order, you agree to our terms and conditions.
                    </p>
                    <p className="text-xs text-muted-foreground text-center">
                      🔒 Secure payment with end-to-end encryption
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default Checkout;
