import React from 'react';
import { useStoreState } from 'easy-peasy';
import { Copy } from 'lucide-react';

interface QRCodeDisplayProps {
    amount: number;
    accountHolderName: string;
    upiId: string;
    onQRClick: () => void;
    qrCodeUrl?: string;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
    amount,
    upiId,
    onQRClick,
    accountHolderName,
    qrCodeUrl,
}) => {

    const appMetadata = useStoreState((state: any) => state.appMetaDataInfo);
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const fallbackQR_URL = appMetadata?.upi_qr_code ? `${API_BASE_URL}${appMetadata.upi_qr_code}` : '';
    const QR_URL = qrCodeUrl || fallbackQR_URL;

    return (
        <div className="flex flex-col items-center mb-6">
            <p className="text-sm text-muted-foreground mb-2">
                Scan QR code
            </p>
            <div
                className="bg-muted rounded-lg mb-4 cursor-pointer hover:bg-muted/80 transition-colors"
            // onClick={onQRClick}
            >
                {QR_URL ? (
                    <img src={QR_URL} alt="QR_Code" className='w-full h-auto' loading="lazy" />
                ) : (
                    <div className="w-[120px] h-[120px] bg-gray-200 rounded-lg flex items-center justify-center">
                        <span className="text-gray-500 text-sm">No QR Code</span>
                    </div>
                )}
            </div>

            <div className="text-center">
                <p className="text-sm font-medium text-foreground mb-2">Pay ₹{amount} to</p>
                <p className="text-sm font-medium text-foreground mb-2">{accountHolderName}</p>
                <span className="inline-flex items-center rounded-full border px-3 py-1 text-sm text-foreground bg-background">
                    {upiId}
                    &nbsp; &nbsp;
                    <Copy
                        size={14}
                        className="cursor-pointer text-muted-foreground hover:text-primary"
                        onClick={() => navigator.clipboard.writeText(upiId)}
                    />
                </span>
            </div>
        </div>
    );
};

export default QRCodeDisplay;