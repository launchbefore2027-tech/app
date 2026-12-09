import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { addUserTransaction, usersVerifyTransactions } from '@/services/transactionsService';
import { useStoreState } from 'easy-peasy';

interface TransactionFormProps {
    amount: number;
    onSubmit: (transactionId: string) => void;
    upiId: string;
    accountHolderName: string;
    adminName: string;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
    amount,
    onSubmit,
    upiId,
    accountHolderName,
    adminName
}) => {
    const [transactionId, setTransactionId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const userId = useStoreState((state) => (state as any).userInfo?.user_id);
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!transactionId.trim()) {
            toast({
                title: "Error",
                description: "Please enter a valid transaction ID",
                variant: "destructive",
            });
            return;
        }

        setIsSubmitting(true);

        // const addUserTransactionPayload = {
        //     user_id: userId,
        //     upi_id: upiId,
        //     amount: amount,
        //     account_holder_name: accountHolderName, admin_name: adminName, upi_transaction_id: transactionId, comment: '', status: 'PENDING'
        // }
        const usersVerifyTransactionsPayload = {
            user_id: userId,
            upi_id: upiId,
            amount: amount,
            upi_transaction_id: transactionId
            // account_holder_name: accountHolderName, admin_name: adminName, upi_transaction_id: transactionId, comment: '', status: 'PENDING'
        }
        try {
            const response = await usersVerifyTransactions(usersVerifyTransactionsPayload);
            // const response = await addUserTransaction(payload);

            // Backend sends status: 201
            if (response.status === 201) {
                setTimeout(() => {
                    onSubmit(transactionId);
                    toast({
                        title: "Success",
                        description: `Payment of ₹${amount} submitted successfully!`,
                    });
                    setIsSubmitting(false);
                    setTransactionId('');
                }, 1000);
            }

        } catch (error: any) {
            console.error("Error adding transaction:", error);

            // ✓ Extract backend message safely
            const backendMessage =
                error?.response?.data?.message ||   // Message from backend JSON
                error?.message ||                   // General axios error
                "Something went wrong. Please try again.";

            toast({
                title: "Failed",
                description: backendMessage,
                variant: "destructive",
            });

            setIsSubmitting(false);
            setTransactionId('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="transactionId">Enter UPI Transaction ID</Label>
                <Input
                    id="transactionId"
                    type="text"
                    placeholder="Enter transaction ID"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="w-full"
                />
            </div>

            <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={isSubmitting || !transactionId.trim()}
            >
                {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
        </form>
    );
};

export default TransactionForm;