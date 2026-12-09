import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ResponsiveLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft } from "lucide-react";
import { useStoreState, useStoreActions } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Store state
  const cart = useStoreState((state: any) => state.cart);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);
  const userInfo = useStoreState((state: any) => state.userInfo);

  // Store actions - use async thunks for backend sync
  const updateCartQuantityAsync = useStoreActions((actions: any) => actions.updateCartQuantityAsync);
  const removeFromCartAsync = useStoreActions((actions: any) => actions.removeFromCartAsync);
  const clearCartAsync = useStoreActions((actions: any) => actions.clearCartAsync);
  const fetchCart = useStoreActions((actions: any) => actions.fetchCart);

  // Load cart from backend when component mounts
  useEffect(() => {
    console.log('Cart component mounted or userInfo changed');
    if (userInfo?._id && isAuthenticated) {
      fetchCart(userInfo._id);
    }
  }, [userInfo?._id, isAuthenticated, fetchCart]);

  const handleQuantityUpdate = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveItem(itemId);
      return;
    }

    if (!userInfo?._id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to update cart items.",
        variant: "destructive",
      });
      return;
    }

    try {
      await updateCartQuantityAsync({
        userId: userInfo._id,
        itemId,
        quantity: newQuantity
      });

      toast({
        title: "Quantity Updated",
        description: "Cart item quantity has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update cart item quantity.",
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!userInfo?._id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to remove cart items.",
        variant: "destructive",
      });
      return;
    }

    try {
      await removeFromCartAsync({
        userId: userInfo._id,
        itemId
      });

      toast({
        title: "Item Removed",
        description: "Item has been removed from your cart.",
        variant: "destructive",
      });
    } catch (error) {
      toast({
        title: "Remove Failed",
        description: "Failed to remove item from cart.",
        variant: "destructive",
      });
    }
  };

  const handleClearCart = async () => {
    if (!userInfo?._id) {
      toast({
        title: "Authentication Required",
        description: "Please log in to clear your cart.",
        variant: "destructive",
      });
      return;
    }

    try {
      await clearCartAsync(userInfo._id);

      toast({
        title: "Cart Cleared",
        description: "All items have been removed from your cart.",
        variant: "destructive",
      });
    } catch (error) {
      toast({
        title: "Clear Failed",
        description: "Failed to clear cart.",
        variant: "destructive",
      });
    }
  };

  const handleCheckout = () => {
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
        description: "Add items to your cart before checkout.",
        variant: "destructive",
      });
      return;
    }

    navigate("/checkout");
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (cart.items.length === 0) {
    return (
      <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
        <div>
          <div className="container mx-auto px-4 py-4 md:py-6">
            <div className="flex items-center gap-2 md:gap-4 mb-6">
              <Button
                variant="ghost"
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
                size="sm"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Back to Products</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </div>

            <Card className="max-w-md mx-auto">
              <CardContent className="flex flex-col items-center justify-center py-12 px-6">
                <ShoppingCart className="h-12 w-12 md:h-16 md:w-16 text-muted-foreground mb-4" strokeWidth={1.5} />
                <h2 className="text-lg md:text-xl font-semibold mb-2 text-center">Your Cart is Empty</h2>
                <p className="text-sm md:text-base text-muted-foreground text-center mb-6">
                  Add some precious metals to your cart to get started.
                </p>
                <Button onClick={() => navigate('/')} className="w-full" size="lg">
                  Browse Products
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
        <div className="container mx-auto px-4 py-4 md:py-8">
          {/* Header - Mobile Optimized */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/')}
                className="flex items-center gap-2 w-fit"
                size="sm"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                <span className="hidden sm:inline">Continue Shopping</span>
                <span className="sm:hidden">Back</span>
              </Button>
              <h1 className="text-xl md:text-2xl font-bold">Shopping Cart</h1>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearCart}
              className="flex items-center gap-2 w-fit"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              Clear Cart
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3 md:space-y-4">
              {cart.items.map((item: any) => (
                <Card key={item.id}>
                  <CardContent className="p-4 md:p-6">
                    {/* Mobile Layout - Stacked */}
                    <div className="flex flex-col space-y-4 md:hidden">
                      {/* Product Info */}
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.productType === 'GOLD'
                          ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                          {item.productType === 'GOLD' ? 'Au' : 'Ag'}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-base">{item.productName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {item.weight}g • {formatPrice(item.pricePerGram)}/g
                          </p>
                        </div>

                        {/* Remove Button - Top Right on Mobile */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive flex-shrink-0"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </Button>
                      </div>

                      {/* Quantity and Price Row */}
                      <div className="flex items-center justify-between">
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" strokeWidth={1.5} />
                          </Button>

                          <span className="w-10 text-center font-medium">{item.quantity}</span>

                          <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" strokeWidth={1.5} />
                          </Button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="font-semibold text-base">{formatPrice(item.totalPrice)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Desktop Layout - Horizontal */}
                    <div className="hidden md:flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${item.productType === 'GOLD'
                          ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                          {item.productType === 'GOLD' ? 'Au' : 'Ag'}
                        </div>

                        <div>
                          <h3 className="font-semibold">{item.productName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {item.weight}g • {formatPrice(item.pricePerGram)}/g
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" strokeWidth={1.5} />
                          </Button>

                          <span className="w-8 text-center font-medium">{item.quantity}</span>

                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleQuantityUpdate(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" strokeWidth={1.5} />
                          </Button>
                        </div>

                        {/* Price */}
                        <div className="text-right min-w-[100px]">
                          <p className="font-semibold">{formatPrice(item.totalPrice)}</p>
                        </div>

                        {/* Remove Button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary - Sticky on Desktop, Bottom on Mobile */}
            <div className="lg:col-span-1 order-first lg:order-last">
              <Card className="lg:sticky lg:top-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg md:text-xl">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 md:space-y-4">
                  <div className="flex justify-between text-sm md:text-base">
                    <span>Items ({cart.totalItems})</span>
                    <span>{formatPrice(cart.totalAmount)}</span>
                  </div>

                  <div className="flex justify-between text-sm md:text-base">
                    <span>Shipping</span>
                    <span className="text-green-600 font-medium">Free</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-base md:text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(cart.totalAmount)}</span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCheckout}
                    disabled={cart.isLoading}
                  >
                    {cart.isLoading ? "Processing..." : "Proceed to Checkout"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    Secure checkout with end-to-end encryption
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default Cart;