import { FileTextIcon } from "@radix-ui/react-icons";
import { BentoCard, BentoGrid } from "@/components/magicui/bento-grid";
import ResponsiveLayout from "@/components/layout"; // Import the layout

const features = [
  {
    Icon: FileTextIcon,
    name: "Save your files",
    description: "We automatically save your files as you type.",
    href: "#",
    cta: "Learn more",
    _id: "1",
    // Update background for dark mode compatibility if needed, or remove if BentoCard handles it
    background: <div className="absolute inset-0 bg-muted/50 dark:bg-muted/50" />,
  },
];

// Mock Product Data
const productDetails = {
  title: "Gold Coin",
  weight: "1 gram",
  purity: "916 Hallmark",
  description: "A high-quality 916 Hallmark gold coin, perfect for investment and gifting purposes.",
  additionalInfo: [
    "Finely crafted with precision",
    "Guaranteed purity and authenticity",
    "Ideal for collectors and investors",
  ],
};

export function ProductPage() {
  return (
    // Wrap content in ResponsiveLayout
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div>
        {/* Main container with padding and dark mode background */}
        <div className="container mx-auto p-6 rounded-lg bg-card dark:bg-card shadow-lg border border-border dark:border-border">
          {/* Flex container for side-by-side layout on medium screens and up */}
          <div className="flex flex-col md:flex-row items-start gap-8">

            {/* Left Side - Card Grid (Adjust width and styling) */}
            <div className="w-full md:w-1/3 lg:w-2/5">
              {/* Removed justify-center, let BentoGrid handle alignment */}
              <BentoGrid className="w-full">
                {features.map((feature, idx) => (
                  // Ensure BentoCard adapts to dark mode if it doesn't automatically
                  <BentoCard key={idx} className="w-full h-48" {...feature} />
                ))}
              </BentoGrid>
            </div>

            {/* Right Side - Product Details (Adjust width, text colors, spacing) */}
            <div className="w-full md:w-2/3 lg:w-3/5 text-left space-y-3">
              {/* Apply dark mode text colors */}
              <h2 className="text-3xl font-bold text-foreground dark:text-foreground">{productDetails.title}</h2>
              <p className="text-lg font-medium text-foreground dark:text-foreground">Weight: {productDetails.weight}</p>
              <p className="text-lg font-medium text-foreground dark:text-foreground">Purity: {productDetails.purity}</p>
              <p className="text-base text-muted-foreground dark:text-muted-foreground pt-2">{productDetails.description}</p>

              {/* Additional Information List */}
              <ul className="list-disc list-inside space-y-1 pt-2">
                {productDetails.additionalInfo.map((info, idx) => (
                  <li key={idx} className="text-base text-muted-foreground dark:text-muted-foreground">{info}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </ResponsiveLayout>
  );
}
