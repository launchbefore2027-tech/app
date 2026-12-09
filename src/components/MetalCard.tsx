import React, { useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Coins, Award } from 'lucide-react';

interface MetalCardProps {
    metal: string;
    balance: number;
    amount: string;
    setAmount: (value: string) => void;
    color: string;
    processingMetal: 'gold' | 'silver' | null;
    onRedeem: (metal: 'gold' | 'silver', amount: string) => void;
}

const MetalCard = React.memo(function MetalCard({
    metal,
    balance,
    amount,
    setAmount,
    color,
    processingMetal,
    onRedeem
}: MetalCardProps) {

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow empty input
        if (value === '') {
            setAmount('');
            return;
        }
        // Convert to number and check if it's valid
        const numValue = parseInt(value, 10);
        if (!isNaN(numValue) && numValue >= 0) {
            setAmount(numValue.toString());
        }
    }, [setAmount]);

    const handleFixedValueClick = useCallback((value: number) => {
        // Only set the value if user has enough balance
        if (value <= balance) {
            setAmount(value.toString());
        }
    }, [balance, setAmount]);

    // Define fixed values based on metal type
    const getFixedValues = useCallback(() => {
        if (metal.toLowerCase() === 'gold') {
            return [1000, 2000, 5000];
        } else {
            return [5000, 10000, 15000];
        }
    }, [metal]);

    const getValidationMessage = useCallback(() => {
        if (!amount) return null;

        const numAmount = parseFloat(amount);
        const roundedAmount = Math.floor(numAmount);

        if (numAmount <= 0) {
            return "Please enter a valid amount";
        }
        // 1000 milli grams = 1 Gram Gold
        if (metal === 'gold' && roundedAmount < 1000) {
            return "Minimum redemption for Gold is 1000 milli grams";
        }

        // 5000 milli grams = 5 GramsSilver
        if (metal === 'silver' && roundedAmount < 5000) {
            return "Minimum redemption for Silver is 5000 milli grams";
        }

        if (numAmount !== roundedAmount) {
            return "Please enter a whole number of milli grams";
        }

        if (numAmount > balance) {
            return `Maximum redeemable amount is ${Math.floor(balance)}mg`;
        }

        return null;
    }, [amount, metal, balance]);

    return (
        <Card className="w-full">
            <CardHeader className="pb-4">
                <div className="flex items-center space-x-2">
                    <div className={`p-2 rounded-lg ${color}`}>
                        {metal === 'Gold' ?
                            <Coins className="h-5 w-5 text-white" strokeWidth={1.5} /> :
                            <Award className="h-5 w-5 text-white" strokeWidth={1.5} />
                        }
                    </div>
                    <div>
                        <CardTitle className="text-lg">{metal}</CardTitle>
                        <CardDescription>Available: {balance} mg</CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor={`${metal.toLowerCase()}-amount`}>Amount to Redeem (milli grams)</Label>
                    <div className="space-y-2">
                        <Input
                            id={`${metal.toLowerCase()}-amount`}
                            type="number"
                            placeholder="0"
                            value={amount}
                            onChange={handleInputChange}
                            onKeyDown={(e) => {
                                // Prevent decimal point
                                if (e.key === '.' || e.key === ',') {
                                    e.preventDefault();
                                }
                            }}
                            step="1"
                            min="0"
                            max={balance}
                            className={amount && getValidationMessage() ? "border-red-500" : ""}
                        />
                        {amount && (
                            <div className="text-sm">
                                {getValidationMessage() && (
                                    <p className="text-red-500">{getValidationMessage()}</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex space-x-2">
                    {getFixedValues().map((value) => (
                        <Button
                            key={value}
                            variant="outline"
                            size="sm"
                            onClick={() => handleFixedValueClick(value)}
                            disabled={value > balance}
                            className="flex-1"
                        >
                            {value} mg
                        </Button>
                    ))}
                </div>

                <div className="relative">
                    <Button
                        onClick={() => onRedeem(metal.toLowerCase() as 'gold' | 'silver', amount)}
                        disabled={Boolean(amount && getValidationMessage()) || processingMetal === metal.toLowerCase()}
                        className="w-full"
                    >
                        {processingMetal === metal.toLowerCase() ? 'Processing...' : `Redeem ${metal}`}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
});

export default MetalCard;
