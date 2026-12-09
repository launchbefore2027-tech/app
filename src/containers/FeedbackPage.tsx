import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Loader2, Mail, Phone, MessageSquare, User } from 'lucide-react';
import { useFaqs } from '@/hooks/useFaqs';
import { submitContactForm } from '@/services/contactService';
import { loadUserDetails } from '@/lib/userDetails';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useStoreState } from 'easy-peasy';
import ResponsiveLayout from '@/components/layout';

const FeedbackPage: React.FC = () => {
  // FAQ State
  // Shared, cached FAQ list (one request per session across the whole app)
  const { faqs, status: faqStatus, retry: fetchFAQs } = useFaqs();
  const loadingFAQs = faqStatus === 'idle' || faqStatus === 'loading';
  const faqError = faqStatus === 'error' ? 'Failed to load FAQs. Please try again later.' : null;
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Contact Form State
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  
  const userInfo = useStoreState((state: any) => state.userInfo);
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Fetch user data for Contact form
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

  // Auto-fill form with user data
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

    if (!formData.message) {
      toast({
        title: 'Validation Error',
        description: 'Please enter your message.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
      const submissionData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      };
      
      if (isAuthenticated && authUserData?.userId) {
        submissionData.user_id = authUserData.userId;
      }
      
      const response = await submitContactForm(submissionData);

      if (response.success) {
        toast({
          title: 'Success!',
          description: 'Your message has been sent successfully. We will get back to you soon.',
        });
        if (isAuthenticated && userInfo) {
          setFormData((prev) => ({
            ...prev,
            message: '',
          }));
        } else {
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
      <div className="container max-w-4xl mx-auto py-8 space-y-8 pb-8">
        
        {/* FAQ SECTION */}
        <div className="space-y-6">
          {/* FAQ Header Card */}
          <Card className="shadow-lg border-border">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="bg-primary/10 p-4 rounded-full">
                  <HelpCircle className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl md:text-3xl font-bold">
                Frequently Asked Questions
              </CardTitle>
              <CardDescription className="text-base">
                Find answers to common questions about our service
              </CardDescription>
            </CardHeader>
          </Card>

          {/* FAQ Loading State */}
          {loadingFAQs && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          )}

          {/* FAQ Error State */}
          {faqError && !loadingFAQs && (
            <Card className="max-w-md w-full mx-auto">
              <CardContent className="pt-6 text-center">
                <div className="text-destructive mb-4">
                  <HelpCircle className="h-12 w-12 mx-auto" />
                </div>
                <p className="text-foreground mb-4">{faqError}</p>
                <Button onClick={fetchFAQs} variant="default">
                  Retry
                </Button>
              </CardContent>
            </Card>
          )}

          {/* FAQs List */}
          {!loadingFAQs && !faqError && (
            <>
              {faqs.length === 0 ? (
                <Card className="shadow-md">
                  <CardContent className="py-12 text-center">
                    <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No FAQs available at the moment.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <Card
                      key={faq._id}
                      className="overflow-hidden transition-all duration-200 hover:shadow-md border-border"
                    >
                      <button
                        onClick={() => toggleExpand(faq._id)}
                        className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-muted/50 transition-colors"
                      >
                        <span className="font-semibold text-foreground flex-1">
                          {faq.question}
                        </span>
                        <div className="flex-shrink-0">
                          {expandedId === faq._id ? (
                            <ChevronUp className="h-5 w-5 text-primary" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                      </button>

                      <div
                        className={`overflow-hidden transition-all duration-300 ${
                          expandedId === faq._id ? 'max-h-96' : 'max-h-0'
                        }`}
                      >
                        <div className="px-5 pb-5 pt-2 border-t border-border">
                          <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* FAQ Footer Info */}
              {faqs.length > 0 && (
                <Card className="bg-muted/50 border-border">
                  <CardContent className="py-4 text-center">
                    <p className="text-sm text-muted-foreground">
                      Still have questions? <span className="font-semibold text-foreground">Contact our support team</span> for assistance.
                    </p>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>

        {/* CONTACT US SECTION */}
        <div className="max-w-2xl mx-auto">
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
                      Name
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Email Field */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Phone Field */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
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

      </div>
    </ResponsiveLayout>
  );
};

export default FeedbackPage;
