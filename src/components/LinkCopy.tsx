import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface LinkCopyProps {
    link: string | undefined;
    className?: string;
    variant?: "default" | "compact";
    userId?: string;
}

export const LinkCopy = ({ link, className, variant = "default", userId }: LinkCopyProps) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            if (link) {
                await navigator.clipboard.writeText(link);
                setCopied(true);
                // toast({
                //     title: "Link copied!",
                //     description: "Referral link has been copied to your clipboard.",
                //     className: "bg-success text-success-foreground",
                // });
                setTimeout(() => setCopied(false), 2000);
            }
        } catch (error) {
            toast({
                title: "Failed to copy",
                description: "Please try again or copy the link manually.",
                variant: "destructive",
            });
        }
    };

    const isCompact = variant === "compact";

    const handleShare = async () => {
        if (navigator.share) {
            try {
                if (link) {
                    await navigator.share({
                        title: "Check this out!",
                        text: "I found something interesting:",
                        url: link
                    });
                }
            } catch (err) {
                console.error("Error sharing:", err);
            }
        } else {
            alert("Sharing not supported in this browser");
        }
    };

    return (
        <div
            className={cn(
                "flex items-center gap-3 p-4 bg-gradient-card rounded-xl border shadow-soft",
                isCompact && "p-3 gap-2",
                className
            )}
        >
            <div className="flex-1 min-w-0">
                <p className={cn(
                    "text-muted-foreground font-medium truncate",
                    isCompact ? "text-sm" : "text-base"
                )}>
                    {userId}
                </p>
            </div>

            <Button
                onClick={handleCopy}
                variant="outline"
                size={isCompact ? "sm" : "default"}
                className="shrink-0 border-primary/20 hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200"
            >
                {copied ? (
                    <Check className={cn("h-4 w-4", !isCompact && "mr-2")} strokeWidth={1.5} />
                ) : (
                    <Copy className={cn("h-4 w-4", !isCompact && "mr-2")} strokeWidth={1.5} />
                )}
                {!isCompact && (copied ? "Copied!" : "Copy")}
            </Button>

            {/* Share Button */}
            <Button
                onClick={handleShare}
                variant="outline"
                size={isCompact ? "sm" : "default"}
                className="shrink-0 border-primary/20 hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200"
            >
                Share
            </Button>
        </div>
    );
};