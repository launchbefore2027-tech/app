import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins } from "lucide-react";

interface MetalProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MetalProductDialog({ open, onOpenChange }: MetalProductDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Metal Points Information</DialogTitle>
          <DialogDescription>
            Learn about our Gold and Silver point systems
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4">
          {/* Gold Points Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Coins className="h-5 w-5 text-yellow-500" />
                Gold Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Gold points are our premium reward currency. They can be:
                </p>
                <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Redeemed for exclusive premium rewards</li>
                  <li>Used in special tournaments</li>
                  <li>Traded for higher value items</li>
                  <li>Collected to achieve VIP status</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Silver Points Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Coins className="h-5 w-5 text-gray-400" />
                Silver Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Silver points are our standard reward currency. They can be:
                </p>
                <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Redeemed for regular rewards</li>
                  <li>Used in standard tournaments</li>
                  <li>Accumulated for special promotions</li>
                  <li>Converted to game credits</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
