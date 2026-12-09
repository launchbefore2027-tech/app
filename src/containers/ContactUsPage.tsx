import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { submitContactForm } from '@/services/contactService';
import { Mail, Phone, MessageSquare, User, Loader2 } from 'lucide-react';
import { useStoreState } from 'easy-peasy';
import { loadUserDetails } from '@/lib/userDetails';
import ResponsiveLayout from '@/components/layout';

const ContactUsPage = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  
  // Get user info from store
  const userInfo = useStoreState((state: any) => state.userInfo);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  // Fetch user data if not already loaded
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setIsLoadingUserData(true);
        const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
        const userId = authUserData?.id;
        
        if (userId && !userInfo) {
          await loadUserDetails(userId);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoadingUserData(false);
      }
    };

    if (isAuthenticated && !userInfo) {
      loadUserData();
    } else {
      setIsLoadingUserData(false);
    }
  }, [isAuthenticated, userInfo]);

  // Auto-fill form with user data when userInfo is available
  useEffect(() => {
    if (isAuthenticated && userInfo) {
      setFormData((prev) => ({
        ...prev,
        name: userInfo.user_name || userInfo.userName || '',
        email: userInfo.email || userInfo.emailId || userInfo.email_id || '',
        phone: userInfo.mobileNumber || userInfo.mobile_number || '',
      }));
    }
  }, [isAuthenticated, userInfo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all fields.',
        variant: 'destructive',
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    // Phone validation (basic)
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone.replace(/[\s-]/g, ''))) {
      toast({
        title: 'Invalid Phone',
        description: 'Please enter a valid phone number (10-15 digits).',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare submission data
      const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
      const submissionData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      };
      
      // ✅ FIX: Use authUserData.userId (custom user_id) instead of authUserData.id (MongoDB ObjectId)
      // authUserData.userId contains the custom user_id like "JOHN-0005-A9F2"
      // authUserData.id contains the MongoDB ObjectId like "67c5afa20fda2e655a53a33d"
      if (isAuthenticated && authUserData?.userId) {
        submissionData.user_id = authUserData.userId; // ✅ This is the custom user_id string
      }
      
      const response = await submitContactForm(submissionData);

      if (response.success) {
        toast({
          title: 'Success!',
          description: 'Your message has been sent successfully. We will get back to you soon.',
        });
        // Reset only the message field for authenticated users
        if (isAuthenticated && userInfo) {
          setFormData((prev) => ({
            ...prev,
            message: '',
          }));
        } else {
          // Reset entire form for non-authenticated users
          setFormData({
            name: '',
            email: '',
            phone: '',
            message: '',
          });
        }
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to send message. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ResponsiveLayout contentHeight="max-h-[calc(100dvh-150px)]">
      <div className="container max-w-2xl mx-auto py-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl md:text-3xl font-bold text-center">Contact Us</CardTitle>
            <CardDescription className="text-center">
              Have questions or feedback? We'd love to hear from you. Fill out the form below and we'll get back to you as soon as possible.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingUserData ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {/* Phone Field */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                {/* Message Field */}
                <div className="space-y-2">
                  <Label htmlFor="message" className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Message <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Type your message here..."
                    value={formData.message}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                    rows={6}
                    required
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </ResponsiveLayout>
  );
};

export default ContactUsPage;
