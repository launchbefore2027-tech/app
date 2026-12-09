import ResponsiveLayout from "@/components/layout";
import { UpdateProfileForm } from "@/components/update-profile";
import { Image } from "lucide-react"; // Import an icon for placeholder

const UpdateProfilePage = () => {
    return (
        <div className="flex flex-grow items-stretch">
            {/* Grid container */}
            <div className="grid flex-grow lg:grid-cols-1">
                {/* Left Column: Form */}
                {/* Center content vertically and horizontally */}
                <div className="flex flex-col items-center justify-center gap-4 p-0 md:p-0">
                    {/* Adjust max-width as needed, e.g., max-w-sm or max-w-md */}
                    <div className="w-full max-w-sm">
                        {/* Assuming UpdateProfileForm handles its own dark mode styling */}
                        <UpdateProfileForm />
                    </div>
                </div>

                {/* Right Column: Placeholder */}
                {/* Use a dark background and center a placeholder icon */}
                <div className="relative hidden bg-gray-100 dark:bg-gray-900 lg:flex items-center justify-center">
                    {/* Placeholder Icon */}
                    {/* <Image className="h-32 w-32 text-gray-400 dark:text-gray-700" strokeWidth={1} /> */}
                    {/* Remove the img tag if using icon placeholder */}
                    {/* <img
                            src="https://ui.shadcn.com/placeholder.svg"
                            alt="Image"
                            className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                        /> */}
                    {/* <img
                        src="https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=1931&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // Example dark-themed image
                        alt="Abstract background"
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover dark:brightness-50" // Adjusted brightness
                    /> */}
                </div>
            </div>
        </div>
    )
}

export default UpdateProfilePage;
