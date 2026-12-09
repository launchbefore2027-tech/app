import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useRef, useState } from "react";
import { userUpdateProfileService } from "@/services/authService";
import { useStoreActions, useStoreState } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";
import { AxiosError } from "axios";
import { loadUserDetails } from "@/lib/userDetails";
// KYC (Aadhaar / PAN) uploads are temporarily disabled. To re-enable, restore the
// commented blocks marked "KYC" in this file and the matching server handling in
// PATCH /user/update-profile (lucky_scratch_server/routes/user/auth.js).
// import { openAuthenticatedDocument } from "@/utils/fetchDocument";
// import { Upload, File, X } from "lucide-react";

export function UpdateProfileForm({
    className,
    ...props
}: React.ComponentPropsWithoutRef<"form">) {
    const userObjectId = useStoreState((state) => state.userInfo?._id);
    const userAddress = useStoreState((state) => state.userInfo?.address);
    const userAlterMobileNumber = useStoreState((state) => state.userInfo?.alternate_mobile_number);
    const setUserInfo = useStoreActions((actions: any) => actions.setUserInfo);
    // KYC: const userAadharCard = useStoreState((state) => state.userInfo?.aadhar_card);
    // KYC: const userPanCard = useStoreState((state) => state.userInfo?.pan_card);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        alternate_mobile_number: userAlterMobileNumber || "",
        address: {
            street: userAddress?.street || "",
            area: userAddress?.area || "",
            city: userAddress?.city || "",
            state: userAddress?.state || "",
            country: userAddress?.country || "",
        }
    });
    // KYC: const [aadharFile, setAadharFile] = useState<File | null>(null);
    // KYC: const [panFile, setPanFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);

    // Handle input changes (including nested address fields)
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        if (name.includes("address.")) {
            const field = name.split(".")[1]; // Extract the field name (e.g., street, city)
            setFormData((prev) => ({
                ...prev,
                address: { ...prev.address, [field]: value },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    // KYC: document view + upload handlers (Aadhaar / PAN)
    // const handleViewOwnDocument = async (storedPath: string | null | undefined, docType: string) => {
    //     try {
    //         const objectUrl = await openAuthenticatedDocument(storedPath);
    //         window.open(objectUrl, "_blank", "noopener,noreferrer");
    //         setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    //     } catch (error) {
    //         toast({ title: `Unable to open ${docType}`, variant: "destructive" });
    //     }
    // };
    // const validateKycFile = (file: File) => {
    //     const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    //     if (!validTypes.includes(file.type)) {
    //         toast({ title: "Invalid File Type", description: "Please upload only JPEG, PNG, GIF or PDF files.", variant: "destructive" });
    //         return false;
    //     }
    //     if (file.size > 5 * 1024 * 1024) {
    //         toast({ title: "File Too Large", description: "File size should not exceed 5MB.", variant: "destructive" });
    //         return false;
    //     }
    //     return true;
    // };
    // const handleAadharUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const file = e.target.files?.[0];
    //     if (file && validateKycFile(file)) setAadharFile(file);
    // };
    // const handlePanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const file = e.target.files?.[0];
    //     if (file && validateKycFile(file)) setPanFile(file);
    // };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submittingRef.current || !userObjectId) return;
        submittingRef.current = true;
        setIsSubmitting(true);
        try {
            // JSON body: only the fields the server lets a user change. (KYC files,
            // when re-enabled, need a multipart FormData body instead.)
            const payload = {
                alternate_mobile_number: formData.alternate_mobile_number.trim(),
                address: {
                    street: formData.address.street.trim(),
                    area: formData.address.area.trim(),
                    city: formData.address.city.trim(),
                    state: formData.address.state.trim(),
                    country: formData.address.country.trim(),
                },
            };

            const response = await userUpdateProfileService(userObjectId, payload);

            // Put the saved profile into the store right away. Other screens (claims,
            // checkout) read the address from the store, and leaving the old copy
            // there is what made claims fail with "Complete delivery address ...".
            if (response?.data) {
                setUserInfo(response.data);
            } else {
                await loadUserDetails(userObjectId, { force: true }).catch(() => undefined);
            }

            toast({
                title: "Profile Updated",
                description: "Your profile has been updated successfully.",
                variant: "default",
            });
        } catch (error) {
            console.error("Error updating profile:", error);

            const data = (error as AxiosError<{ message?: string; error?: string }>).response?.data;
            toast({
                title: "Profile Update Failed",
                description: data?.message || data?.error || "There was an error updating your profile. Please try again.",
                variant: "destructive",
            })
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        setFormData({
            alternate_mobile_number: userAlterMobileNumber || "",
            address: {
                street: userAddress?.street || "",
                area: userAddress?.area || "",
                city: userAddress?.city || "",
                state: userAddress?.state || "",
                country: userAddress?.country || "",
            },
        });
    }, [userAlterMobileNumber, userAddress]);

    return (
        <form className={cn("flex flex-col gap-6", className)} {...props} onSubmit={handleSubmit}>
            <p className="text-sm text-muted-foreground">
                Update your details to keep your profile up to date. Gold and silver claims are delivered to this address.
            </p>
            <div className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="alternate_mobile_number">Alternate Mobile Number</Label>
                    <Input id="alternate_mobile_number" name="alternate_mobile_number" value={formData.alternate_mobile_number} type="text" placeholder="+91" onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="address.street">Street</Label>
                    <Input id="address.street" name='address.street' type="text" value={formData.address.street} placeholder="Enter street" autoComplete="address-line1" maxLength={200} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="address.area">Area</Label>
                    <Input id="address.area" name='address.area' type="text" value={formData.address.area} placeholder="Enter area" autoComplete="address-line2" maxLength={200} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="address.city">City</Label>
                    <Input id="address.city" name='address.city' type="text" value={formData.address.city} placeholder="Enter city" autoComplete="address-level2" maxLength={200} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="address.state">State</Label>
                    <Input id="address.state" name='address.state' value={formData.address.state} type="text" placeholder="Enter State" autoComplete="address-level1" maxLength={200} onChange={handleChange} />
                </div>

                {/* KYC: Aadhaar card upload (temporarily disabled)
                <div className="grid gap-2">
                    <Label htmlFor="aadhar_card">Aadhar Card Upload</Label>
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <Input id="aadhar_card" type="file" accept="image/*,application/pdf" onChange={handleAadharUpload} className="hidden" />
                            <Button type="button" variant="outline" onClick={() => document.getElementById('aadhar_card')?.click()} className="w-full">
                                <Upload className="mr-2 h-4 w-4" />
                                {aadharFile ? 'Change Aadhar Card' : 'Upload Aadhar Card'}
                            </Button>
                        </div>
                        {aadharFile && (
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                                <File className="h-4 w-4" />
                                <span className="text-sm flex-1 truncate">{aadharFile.name}</span>
                                <Button type="button" variant="ghost" size="sm" onClick={() => setAadharFile(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                        {!aadharFile && userAadharCard && (
                            <p className="text-xs text-muted-foreground">
                                Current: <button type="button" onClick={() => handleViewOwnDocument(userAadharCard, 'Aadhar Card')} className="text-blue-600 hover:underline bg-transparent border-none p-0 cursor-pointer">View Uploaded Document</button>
                            </p>
                        )}
                    </div>
                </div>
                */}

                {/* KYC: PAN card upload (temporarily disabled)
                <div className="grid gap-2">
                    <Label htmlFor="pan_card">PAN Card Upload</Label>
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <Input id="pan_card" type="file" accept="image/*,application/pdf" onChange={handlePanUpload} className="hidden" />
                            <Button type="button" variant="outline" onClick={() => document.getElementById('pan_card')?.click()} className="w-full">
                                <Upload className="mr-2 h-4 w-4" />
                                {panFile ? 'Change PAN Card' : 'Upload PAN Card'}
                            </Button>
                        </div>
                        {panFile && (
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                                <File className="h-4 w-4" />
                                <span className="text-sm flex-1 truncate">{panFile.name}</span>
                                <Button type="button" variant="ghost" size="sm" onClick={() => setPanFile(null)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                        {!panFile && userPanCard && (
                            <p className="text-xs text-muted-foreground">
                                Current: <button type="button" onClick={() => handleViewOwnDocument(userPanCard, 'PAN Card')} className="text-blue-600 hover:underline bg-transparent border-none p-0 cursor-pointer">View Uploaded Document</button>
                            </p>
                        )}
                    </div>
                </div>
                */}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Updating...' : 'Update Profile'}
                </Button>
            </div>
        </form>
    )
}
