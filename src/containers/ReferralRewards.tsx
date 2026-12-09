import React, { useState, useEffect } from 'react';
import ResponsiveLayout from '@/components/layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  TrendingUp,
  Users,
  IndianRupee,
  Award,
  User,
  Loader2,
  Gift
} from 'lucide-react';
import {
  getReferralEarnings,
  getReferralStatistics,
  type ReferralStats,
  type ReferralStatistics
} from '@/services/referralService';
import { LinkCopy } from "@/components/LinkCopy";
import { useStoreActions, useStoreState } from 'easy-peasy';

const RewardsPage: React.FC = () => {
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(null);
  const [statistics, setStatistics] = useState<ReferralStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeTabScreen, setActiveTabScreen] = useState('invite_friends');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Get user ID from localStorage
  const getUserId = () => {
    try {
      const authUserData = localStorage.getItem('authUserData');
      if (authUserData) {
        const userData = JSON.parse(authUserData);
        return userData.id;
      }
    } catch (error) {
      console.error('Error parsing auth user data:', error);
    }
    return null;
  };

  const userId = getUserId();

  // Fetch referral earnings data
  const fetchReferralData = React.useCallback(async () => {
    if (!userId) {
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch main referral earnings and statistics using services
      const [earningsResponse, statsResponse] = await Promise.all([
        getReferralEarnings(userId),
        getReferralStatistics(userId)
      ]);

      if (earningsResponse.success && earningsResponse.data) {
        setReferralStats(earningsResponse.data);
      }

      if (statsResponse.success && statsResponse.data) {
        setStatistics(statsResponse.data);
      }

      if (!earningsResponse.success || !statsResponse.success) {
        throw new Error(earningsResponse.message || statsResponse.message || 'Failed to fetch referral data');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load referral data');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchReferralData();
  }, [fetchReferralData]);

  const getLevelBadgeVariant = (level: number) => {
    switch (level) {
      case 1: return 'default';
      case 2: return 'secondary';
      case 3: return 'outline';
      default: return 'default';
    }
  };

  const handleTabChange = (value: string) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTabScreen(value);
      setIsTransitioning(false);
    }, 300);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading your rewards...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={fetchReferralData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div>
        <Tabs value={activeTabScreen} onValueChange={handleTabChange} className="space-y-4">
          <TabsList className="w-full flex gap-8 justify-center bg-transparent border-b border-gray-200 dark:border-gray-700 rounded-none p-0 h-auto">
            <TabsTrigger
              value="rewards"
              className="relative bg-transparent border-0 shadow-none px-4 py-3 text-base font-normal
               text-gray-500 dark:text-gray-400
               transition-colors duration-300 outline-none
               data-[state=active]:text-primary data-[state=active]:font-semibold
               data-[state=active]:bg-transparent
               hover:bg-transparent hover:text-gray-500 dark:hover:text-gray-400
               after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5
               after:bg-primary after:scale-x-0 after:transition-transform after:duration-300
               data-[state=active]:after:scale-x-100
               focus:outline-none focus:ring-0 focus-visible:ring-0"
            >
              Rewards
            </TabsTrigger>

            <TabsTrigger
              value="invite_friends"
              className="relative bg-transparent border-0 shadow-none px-4 py-3 text-base font-normal
               text-gray-500 dark:text-gray-400
               transition-colors duration-300 outline-none
               data-[state=active]:text-primary data-[state=active]:font-semibold
               data-[state=active]:bg-transparent
               hover:bg-transparent hover:text-gray-500 dark:hover:text-gray-400
               after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5
               after:bg-primary after:scale-x-0 after:transition-transform after:duration-300
               data-[state=active]:after:scale-x-100
               focus:outline-none focus:ring-0 focus-visible:ring-0"
            >
              Invite Friends
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="rewards"
            className={`space-y-1 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
          >
            <div className="space-y-1">
              {/* Header */}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Referral Rewards</h1>
                <p className="text-muted-foreground">
                  Track your earnings from the referral program
                </p>
              </div>

              {/* Overview Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                    <IndianRupee className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{referralStats?.totalEarnings?.toLocaleString() || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      From all referral levels
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Direct Referrals</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{referralStats?.directReferralEarnings?.toLocaleString() || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      From Level 1 referrals (5%)
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Indirect Referrals</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ₹{referralStats?.indirectReferralEarnings?.toLocaleString() || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      From Level 2 & 3 (3% & 2%)
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {(statistics?.referralCounts.level1 || 0) +
                        (statistics?.referralCounts.level2 || 0) +
                        (statistics?.referralCounts.level3 || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Across all levels
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed View */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="earnings">Earnings History</TabsTrigger>
                  <TabsTrigger value="statistics">Statistics</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    {/* Referral Level Breakdown */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Referral Level Breakdown</CardTitle>
                        <CardDescription>
                          Earnings distribution across referral levels
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="default">Level 1</Badge>
                            <span className="text-sm text-muted-foreground">5% Commission</span>
                          </div>
                          <span className="font-semibold">{statistics?.referralCounts.level1 || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary">Level 2</Badge>
                            <span className="text-sm text-muted-foreground">3% Commission</span>
                          </div>
                          <span className="font-semibold">{statistics?.referralCounts.level2 || 0}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">Level 3</Badge>
                            <span className="text-sm text-muted-foreground">2% Commission</span>
                          </div>
                          <span className="font-semibold">{statistics?.referralCounts.level3 || 0}</span>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Top Performing Referrals */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Top Performing Referrals</CardTitle>
                        <CardDescription>
                          Users who generated the most earnings for you
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {statistics?.topPerformingReferrals && statistics.topPerformingReferrals.length > 0 ? (
                          <div className="space-y-3">
                            {statistics.topPerformingReferrals.slice(0, 5).map((referral) => (
                              <div key={referral.user.id} className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span className="text-sm font-semibold">
                                      {referral.user.name.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{referral.user.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {referral.transactionCount} transactions
                                    </p>
                                  </div>
                                </div>
                                <span className="font-semibold">
                                  ₹{referral.totalGenerated.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No referral data available yet.</p>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="earnings" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Earnings History</CardTitle>
                      <CardDescription>
                        Detailed view of your referral earnings
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {referralStats?.earnings && referralStats.earnings.length > 0 ? (
                        <div className="space-y-4">
                          {referralStats.earnings.map((earning) => (
                            <div key={earning._id} className="border rounded-lg p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                    <User className="h-5 w-5" />
                                  </div>
                                  <div>
                                    <p className="font-medium">{earning.referredUserId.user_name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {earning.referredUserId.user_id}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-green-600">
                                    +₹{earning.amount.toLocaleString()}
                                  </p>
                                  <Badge variant={getLevelBadgeVariant(earning.level)}>
                                    Level {earning.level}
                                  </Badge>
                                </div>
                              </div>

                              <Separator />

                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <p className="text-muted-foreground">Commission Rate</p>
                                  <p className="font-medium">{(earning.percentage * 100).toFixed(1)}%</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Transaction Amount</p>
                                  <p className="font-medium">
                                    ₹{earning.sourceTransactionId.amount.toLocaleString()}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Date</p>
                                  <p className="font-medium">
                                    {new Intl.DateTimeFormat('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: '2-digit'
                                    }).format(new Date(earning.earnedAt))}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Status</p>
                                  <Badge variant={earning.status === 'completed' ? 'default' : 'secondary'}>
                                    {earning.status}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">No earnings yet. Start referring friends!</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="statistics" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Referral Program Overview</CardTitle>
                        <CardDescription>
                          How the referral program works
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                              <span className="text-sm font-bold text-green-600 dark:text-green-400">1</span>
                            </div>
                            <div>
                              <p className="font-medium">Direct Referral (Level 1)</p>
                              <p className="text-sm text-muted-foreground">
                                Earn 5% when someone you refer makes a deposit
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">2</span>
                            </div>
                            <div>
                              <p className="font-medium">Second Level (Level 2)</p>
                              <p className="text-sm text-muted-foreground">
                                Earn 3% when your referrals refer someone
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                              <span className="text-sm font-bold text-purple-600 dark:text-purple-400">3</span>
                            </div>
                            <div>
                              <p className="font-medium">Third Level (Level 3)</p>
                              <p className="text-sm text-muted-foreground">
                                Earn 2% from third-level referrals
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Summary</CardTitle>
                        <CardDescription>
                          Your referral program performance
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Total Earnings</span>
                            <span className="font-semibold">
                              ₹{statistics?.totalEarnings?.toLocaleString() || 0}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Active Referrals</span>
                            <span className="font-semibold">
                              {(statistics?.referralCounts.level1 || 0) +
                                (statistics?.referralCounts.level2 || 0) +
                                (statistics?.referralCounts.level3 || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Best Performer</span>
                            <span className="font-semibold">
                              {statistics?.topPerformingReferrals?.[0]?.user?.name || 'None yet'}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          <TabsContent
            value="invite_friends"
            className={`space-y-1 transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
          >
            <div className="space-y-1">
              <InviteUserComponent />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ResponsiveLayout>
  );
};

export const InviteUserComponent = () => {
  const userId = useStoreState((state: any) => state.userInfo?._id);
  const uniqueUserId = useStoreState((state: any) => state.userInfo?.user_id);
  const origin = window.location.origin;
  let referralLink: string | undefined;
  if (userId) {
    referralLink = `${origin}/register?userId=${uniqueUserId}&ref=${userId}`;
  }
  // const stats = [
  //   { icon: Users, label: "Friends Referred", value: "12", color: "text-primary" },
  //   { icon: Award, label: "Rewards Earned", value: "$45", color: "text-success" },
  //   { icon: TrendingUp, label: "This Month", value: "3", color: "text-accent" },
  // ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-4 py-8">
        <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto shadow-medium">
          <Gift className="h-8 w-8 text-gray-900 dark:text-gray-100" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Invite Friends & Earn
          </h1>
          <p className="text-muted-foreground text-lg">
            Share your referral link and earn rewards when friends sign up
          </p>
        </div>
      </div>

      {/* Referral Link */}
      <Card className="border-0 shadow-medium bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-center">
            Your Referral Link
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <LinkCopy link={referralLink} userId={uniqueUserId} />
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Share this link with friends to start earning rewards
            </p>
          </div>
        </CardContent>
      </Card>

      {/* How it Works */}
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            {[
              { step: "1", title: "Share Your Link", desc: "Send your referral link to friends" },
              { step: "2", title: "Friend Signs Up", desc: "They create an account using your link" },
              { step: "3", title: "Earn Rewards", desc: "You and your referrer get rewards every time you deposit, and the rewards go up to 3 levels in the referral tree." },
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-4">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold shrink-0">
                  {item.step}
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RewardsPage;
