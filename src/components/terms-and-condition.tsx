import { Checkbox } from "@/components/ui/checkbox"
import { Link } from "react-router-dom"; // Import Link

export function CheckboxWithText() {
    return (
        <div className="items-top flex space-x-2">
            <Checkbox id="terms1" className="p-0" />
            <div className="grid gap-1.5 leading-none">
                <label
                    htmlFor="terms1"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    Accept{" "}
                    {/* Remove target="_blank" */}
                    <Link to="/terms" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                        terms
                    </Link>{" "}
                    &{" "}
                    {/* Remove target="_blank" */}
                    <Link to="/privacy" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                        privacy policy
                    </Link>
                    .
                </label>
                {/* Optional: Keep or remove the descriptive paragraph */}
                {/* <p className="text-sm text-muted-foreground">
                    You agree to our Terms of Service and Privacy Policy.
                </p> */}
            </div>
        </div>
    )
}
