import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useNavigate, useLocation, Link } from "react-router-dom"; // Import Link
// Remove CheckboxWithText import if it's no longer used
// import { CheckboxWithText } from "./terms-and-condition";
import { Checkbox } from "@/components/ui/checkbox"; // Import Checkbox

import React, { useEffect, useState } from "react";
import { z } from "zod";
import { ReloadIcon } from "@radix-ui/react-icons";
import { userRegisterService } from "@/services/authService";
import { useToast } from "@/hooks/use-toast"; // Ensure useToast is imported
import { AxiosError } from "axios";
import { logger } from "@/utils/logger";

// Form validation schema
const registerSchema = z.object({
    userName: z.string()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username cannot exceed 30 characters"),

    emailId: z.string()
        .email("Please enter a valid email address"),

    mobileNumber: z.string()
        .regex(/^[0-9]{10}$/, "Mobile number must be 10 digits")
        .or(z.string().regex(/^\+[0-9]{1,3}[0-9]{10}$/, "Enter a valid mobile number with country code")),

    referralCode: z.string()
        .optional()
    // .transform(val => val === "" ? undefined : val)
    // .refine(val => !val || /^[A-Z0-9]{6,10}$/.test(val), {
    //     message: "Referral code must be 6-10 alphanumeric characters",
    //     path: ["referralCode"]
    // }),

});

export function RegisterForm({
    className,
    ...props
}: React.ComponentPropsWithoutRef<"form">) {

    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        userName: "",
        emailId: "",
        mobileNumber: "",
        // referrerId: ""
    });
    const [referrerId, setReferrerId] = useState(null);
    // Add terms and age to error state type
    const [errors, setErrors] = useState<{ userName?: string; emailId?: string; mobileNumber?: string; referralCode?: string; terms?: string; age?: string }>({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState("");
    // Add state for checkboxes
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [ageConfirmed, setAgeConfirmed] = useState(false);
    const { toast } = useToast(); // Initialize toast

    // Handle pre-fill from login redirect
    useEffect(() => {
        const state = location.state as any;
        if (state?.prefillEmail) {
            setFormData(prev => ({ ...prev, emailId: state.prefillEmail }));
        }
    }, [location.state]);



    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        logger.log(name, value);
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user types
        if (errors[name as keyof typeof errors]) {
            setErrors(prev => ({
                ...prev,
                [name]: ""
            }));
        }
        // Clear terms error if it exists when input changes
        if (errors.terms) {
            setErrors(prev => ({ ...prev, terms: "" }));
        }
        // Clear age error if it exists when input changes
        if (errors.age) {
            setErrors(prev => ({ ...prev, age: "" }));
        }
    };

    const validateForm = () => {
        try {
            // Clear previous errors
            setErrors({});

            // Custom validation before schema validation
            const currentErrors: { [key: string]: string } = {};

            if (!formData.userName.trim()) {
                currentErrors.userName = "Username is required";
            }

            if (!formData.emailId.trim()) {
                currentErrors.emailId = "Email is required";
            }

            if (!formData.mobileNumber.trim()) {
                currentErrors.mobileNumber = "Mobile number is required";
            }

            // If there are any custom validation errors, set them and return false
            if (Object.keys(currentErrors).length > 0) {
                setErrors(currentErrors);
                return false;
            }

            // Proceed with schema validation
            registerSchema.parse(formData);
            return true;
        } catch (error) {
            const formattedErrors: { [key: string]: string } = {};
            if (error instanceof z.ZodError) {
                error.errors.forEach(err => {
                    formattedErrors[err.path[0]] = err.message;
                });
            } else {
                logger.error("Unexpected validation error:", error);
                formattedErrors.userName = "An unexpected error occurred";
            }

            setErrors(formattedErrors);
            return false;
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError("");
        const currentErrors: { terms?: string; age?: string } = {};

        // Validate form fields first
        if (!validateForm()) {
            logger.log("Form validation failed, returning.");
            return; // Stop if basic validation fails
        }

        // Check if terms are accepted
        if (!termsAccepted) {
            logger.log("Terms not accepted");
            currentErrors.terms = "You must accept the terms and privacy policy";
        }

        // Check if age is confirmed
        if (!ageConfirmed) {
            logger.log("Age not confirmed");
            currentErrors.age = "You must confirm you are 20+ years old";
        }

        // If there are any errors, set them and return
        if (Object.keys(currentErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...currentErrors }));
            toast({
                variant: "destructive",
                title: "Please check all requirements",
                description: Object.values(currentErrors)[0] as string,
            });
            return;
        }

        // // Check if terms are accepted
        // if (!termsAccepted) {
        //     console.log("Terms not accepted, returning.");
        //     console.error("Error: Terms and conditions not accepted.");
        //     currentErrors.terms = "You must accept the terms and privacy policy.";
        // } else {
        //     console.log("Terms accepted.");
        // }

        // // Check if age is confirmed
        // if (!ageConfirmed) {
        //     console.log("Age not confirmed, returning.");
        //     console.error("Error: Age not confirmed (must be 20+).");
        //     currentErrors.age = "You must confirm you are 20+ years old.";
        // } else {
        //     console.log("Age confirmed.");
        // }

        // // If there are any checkbox errors, set them, show toast, and return
        // if (Object.keys(currentErrors).length > 0) {
        //     console.error("Checkbox errors found:", currentErrors);
        //     setErrors(prev => ({ ...prev, ...currentErrors })); // Merge with potential validation errors
        //     // Show toast for checkbox errors
        //     toast({
        //         variant: "destructive",
        //         title: "Confirmation Required",
        //         description: Object.values(currentErrors).join(" "), // Combine messages
        //     });
        //     return;
        // }

        // console.log("All validations passed.");
        setIsLoading(true);

        try {
            logger.log("Calling userRegisterService with formData:", formData);
            const response = await userRegisterService({ ...formData, referrerId });
            logger.log("userRegisterService response:", response);

            if (!response?.success) {
                const errorMessage = response.message || "Registration failed";
                logger.error("API Error: Registration failed.", response);
                
                // If user already exists, redirect to login with helpful message
                if (response.code === 'USER_EXISTS' || response.message === 'User already exists.') {
                    toast({
                        variant: "default",
                        title: "Account Already Exists",
                        description: "You already have an account. Redirecting to login...",
                    });
                    // Redirect to login after a short delay
                    setTimeout(() => {
                        navigate("/login", { 
                            state: { 
                                existingEmail: response.existingEmail || formData.emailId,
                                existingMobile: response.existingMobile || formData.mobileNumber,
                                message: "Your account already exists. Please login to continue.",
                                from: (location.state as any)?.from
                            } 
                        });
                    }, 1500);
                    return;
                }
                
                setApiError(errorMessage);
                toast({ // Show toast on API failure
                    variant: "destructive",
                    title: "Registration Failed",
                    description: errorMessage,
                });
                return; // Stop execution
            }

            // Registration successful
            // console.log("Registration successful:", response);
            // const userInfo = {
            //     userName: response.data?.user_name,
            //     emailId: response.data?.email_id,
            //     mobileNumber: response.data?.mobile_number,
            //     referralId: response.data?.referral_id
            // }
            // setUserInfo(userInfo);
            // Optional: Store token if your API returns one
            // if (data.token) {
            //     localStorage.setItem("authToken", data.token);
            // }

            // Redirect to login or dashboard
            logger.log("Registration successful, navigating to OTP verification.");
            navigate("/verify-otp", { 
                state: { 
                    identifier: formData.mobileNumber, 
                    displayEmail: response.data?.email_id || formData.emailId,
                    displayMobile: response.data?.mobile_number || formData.mobileNumber,
                    sentTo: response.data?.sentTo || 'email',
                    type: 'REGISTER',
                    from: (location.state as any)?.from
                } 
            });
        } catch (error) {
            logger.error("Registration error caught in handleSubmit:", error);
            logger.error("Error response data:", (error as any).response?.data);
            logger.error("Error response status:", (error as any).response?.status);
            const axiosError = error as AxiosError;
            const responseData = axiosError.response?.data as any;

            // If user already exists (409 Conflict or 400 Bad Request with message/code), redirect to login with helpful message
            if (
                axiosError.response?.status === 409 || 
                responseData?.code === 'USER_EXISTS' || 
                responseData?.message === 'User already exists.'
            ) {
                toast({
                    variant: "default",
                    title: "Account Already Exists",
                    description: "You already have an account. Redirecting to login...",
                });
                // Redirect to login after a short delay
                setTimeout(() => {
                    navigate("/login", { 
                        state: { 
                            existingEmail: responseData?.existingEmail || formData.emailId,
                            existingMobile: responseData?.existingMobile || formData.mobileNumber,
                            message: "Your account already exists. Please login to continue.",
                                from: (location.state as any)?.from
                        } 
                    });
                }, 1500);
                return;
            }

            const errorMessage = responseData?.message || axiosError.message || "An error occurred during registration. Please try again.";
            setApiError(errorMessage);
            toast({ // Show toast on caught error
                variant: "destructive",
                title: "Registration Error",
                description: errorMessage,
            });
        } finally {
            logger.log("Setting isLoading to false.");
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const ref: any = params.get("ref");
        if (ref) setReferrerId(ref);
    }, []);


    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleSubmit}>
            <div className="grid gap-5">
                <div className="grid gap-2">
                    <Label htmlFor="userName" className="font-semibold">Username</Label>
                    <Input
                        id="userName"
                        name="userName"
                        placeholder="john.doe"
                        value={formData.userName}
                        onChange={handleChange}
                        disabled={isLoading}
                        autoComplete="nickname"
                        className={cn("h-12 rounded-xl bg-card px-4 text-base", (errors.userName || apiError) && "border-destructive")}
                    />
                    {(errors.userName || apiError) && (
                        <p role="alert" className="text-sm text-destructive">{errors.userName || apiError}</p>
                    )}
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="emailId" className="font-semibold">Email</Label>
                    {/* <Input id="email" type="email" placeholder="abcd@example.com" required /> */}
                    <Input
                        id="emailId"
                        name="emailId"
                        placeholder="john.doe@example.com"
                        value={formData.emailId}
                        onChange={handleChange}
                        disabled={isLoading}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        className={cn("h-12 rounded-xl bg-card px-4 text-base", errors.emailId && "border-destructive")}
                    />
                    {errors.emailId && (
                        <p role="alert" className="text-sm text-destructive">{errors.emailId}</p>
                    )}
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="mobileNumber" className="font-semibold">Mobile number</Label>
                    {/* <Input id="mobileNumber" type="text" placeholder="+91" required /> */}
                    <Input
                        id="mobileNumber"
                        name="mobileNumber"
                        placeholder="10-digit mobile number"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        disabled={isLoading}
                        className={cn("h-12 rounded-xl bg-card px-4 text-base", errors.mobileNumber && "border-destructive")}
                    />
                    {errors.mobileNumber && (
                        <p role="alert" className="text-sm text-destructive">{errors.mobileNumber}</p>
                    )}
                </div>
                {/* <div className="grid gap-2">
                    <Label htmlFor="referralCode">Referal Code</Label>
                    <Input
                        id="referralCode"
                        name="referralCode"
                        placeholder="ABCD0001"
                        value={formData.referralCode}
                        onChange={handleChange}
                        disabled={isLoading}

                    />
                </div> */}

                {/* Terms and Conditions Checkbox - Using ui/checkbox */}
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="terms-register"
                        checked={termsAccepted}
                        onCheckedChange={(checked) => {
                            setTermsAccepted(checked === true);
                            if (errors.terms) {
                                setErrors(prev => ({ ...prev, terms: undefined })); // Clear specific error
                            }
                        }}
                        disabled={isLoading}
                        aria-describedby="terms-register-error"
                        className="mt-0.5 p-2" // Adjust top margin if needed for alignment
                    />
                    <div className="grid gap-1.5 leading-none">
                        <label
                            htmlFor="terms-register"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                            Accept{" "}
                            <Link to="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">
                                terms
                            </Link>{" "}
                            &{" "}
                            <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">
                                privacy policy
                            </Link>
                            .
                        </label>
                        {errors.terms && <p id="terms-register-error" className="text-sm font-medium text-destructive">{errors.terms}</p>}
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="age-confirm-register"
                        checked={ageConfirmed}
                        onCheckedChange={(checked) => {
                            setAgeConfirmed(checked === true);
                            if (errors.age) {
                                setErrors((prev) => ({ ...prev, age: undefined }));
                            }
                        }}
                        disabled={isLoading}
                        aria-describedby="age-confirm-register-error"
                        className="p-2" // Adjust top margin if needed for alignment

                    />
                    <label
                        htmlFor="age-confirm-register"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        I confirm I am 20+ years old.
                    </label>
                    {errors.age && (
                        <p
                            id="age-confirm-register-error"
                            className="text-sm font-medium text-destructive ml-2"
                        >
                            {errors.age}
                        </p>
                    )}
                </div>

                <Button type="submit" className="h-12 w-full rounded-xl text-base font-semibold shadow-gold" disabled={isLoading || !ageConfirmed || !termsAccepted}>
                    {isLoading ? (
                        <>
                            <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                            Sending OTP...
                        </>
                    ) : (
                        "Send OTP"
                    )}
                </Button>
            </div>
            <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" state={{ from: (location.state as any)?.from }} className="font-semibold text-primary underline-offset-4 hover:underline">
                    Log in
                </Link>
            </div>
        </form>
    )
}
