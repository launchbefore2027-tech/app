import React from 'react';
import { Button } from '@/components/ui/button';

interface AmountSelectorProps {
    amounts: number[];
    selectedAmount: number | null;
    onAmountSelect: (amount: number) => void;
}

const AmountSelector: React.FC<AmountSelectorProps> = ({
    amounts,
    selectedAmount,
    onAmountSelect,
}) => {
    return (
        <div className="grid grid-cols-3 gap-3 mb-6">
            {amounts.map((amount) => (
                <Button
                    key={amount}
                    variant={selectedAmount === amount ? "default" : "outline"}
                    onClick={() => onAmountSelect(amount)}
                    className="h-12 text-sm font-medium"
                >
                    ₹{amount}
                </Button>
            ))}
        </div>
    );
};

export default AmountSelector;