import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Gift, TrendingUp } from "lucide-react";
import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Reward {
  id: string;
  token: string;
  amount: string;
  claimable: boolean;
  timestamp: string;
  claimed: boolean;
}

interface RewardsSectionProps {
  rewards?: Reward[];
  onClaim?: (rewardId: string) => void;
  onClaimAll?: () => void;
}

const pieData = [
  { name: "ETH", value: 450, color: "hsl(var(--chart-1))" },
  { name: "USDC", value: 1250, color: "hsl(var(--chart-2))" },
  { name: "DAI", value: 890, color: "hsl(var(--chart-3))" },
  { name: "WBTC", value: 340, color: "hsl(var(--chart-4))" },
];

const lineData = [
  { date: "Jan", earnings: 420 },
  { date: "Feb", earnings: 680 },
  { date: "Mar", earnings: 920 },
  { date: "Apr", earnings: 1150 },
  { date: "May", earnings: 1580 },
  { date: "Jun", earnings: 2100 },
  { date: "Jul", earnings: 2930 },
];

export function RewardsSection({ onClaim, onClaimAll }: RewardsSectionProps) {
  const { toast } = useToast();
  
  const { data: rewardsData = [] } = useQuery<Reward[]>({
    queryKey: ["/api/rewards"],
    select: (data: any) => data.map((r: any) => ({
      ...r,
      token: r.tokenSymbol,
      timestamp: new Date(r.timestamp).toISOString().split('T')[0],
    })),
  });

  const rewards = rewardsData.length > 0 ? rewardsData : [
    {
      id: "1",
      token: "ETH",
      amount: "0.245",
      claimable: true,
      timestamp: "2024-11-20",
      claimed: false,
    },
    {
      id: "2",
      token: "USDC",
      amount: "125.50",
      claimable: true,
      timestamp: "2024-11-21",
      claimed: false,
    },
    {
      id: "3",
      token: "DAI",
      amount: "89.25",
      claimable: true,
      timestamp: "2024-11-22",
      claimed: false,
    },
    {
      id: "4",
      token: "ETH",
      amount: "0.120",
      claimable: false,
      timestamp: "2024-11-15",
      claimed: true,
    },
  ];
  const claimableRewards = rewards.filter((r) => r.claimable && !r.claimed);
  const totalClaimable = claimableRewards.reduce((sum, reward) => {
    const value = parseFloat(reward.amount);
    if (reward.token === "ETH") return sum + value * 1850;
    if (reward.token === "WBTC") return sum + value * 45000;
    return sum + value;
  }, 0);

  const breakdown = claimableRewards.reduce(
    (acc, reward) => {
      const existing = acc.find((item) => item.token === reward.token);
      if (existing) {
        existing.amount = (parseFloat(existing.amount) + parseFloat(reward.amount)).toString();
      } else {
        acc.push({ token: reward.token, amount: reward.amount, percentage: 0 });
      }
      return acc;
    },
    [] as Array<{ token: string; amount: string; percentage: number }>
  );

  breakdown.forEach((item) => {
    const value = parseFloat(item.amount);
    const dollarValue =
      item.token === "ETH"
        ? value * 1850
        : item.token === "WBTC"
          ? value * 45000
          : value;
    item.percentage = (dollarValue / totalClaimable) * 100;
  });

  const claimRewardMutation = useMutation({
    mutationFn: async (rewardId: string) => {
      return await apiRequest("POST", `/api/rewards/claim/${rewardId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rewards"] });
      toast({
        title: "Reward Claimed",
        description: "Successfully claimed your reward.",
      });
    },
    onError: () => {
      toast({
        title: "Claim Failed",
        description: "Failed to claim reward. Please try again.",
        variant: "destructive",
      });
    },
  });

  const claimAllMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/rewards/claim-all", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rewards"] });
      toast({
        title: "All Rewards Claimed",
        description: "Successfully claimed all your rewards.",
      });
      onClaimAll?.();
    },
    onError: () => {
      toast({
        title: "Claim Failed",
        description: "Failed to claim rewards. Please try again.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Total Claimable Rewards</h3>
          </div>
          {claimableRewards.length > 0 && (
            <Button 
              onClick={() => claimAllMutation.mutate()} 
              disabled={claimAllMutation.isPending}
              data-testid="button-claim-all"
            >
              {claimAllMutation.isPending ? "Claiming..." : "Claim All"}
            </Button>
          )}
        </div>

        <div className="pt-2">
          <p className="text-4xl font-mono font-semibold" data-testid="text-total-claimable">
            ${totalClaimable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {claimableRewards.length} reward{claimableRewards.length !== 1 ? "s" : ""} available
          </p>
        </div>

        {claimableRewards.length > 0 && (
          <div className="grid gap-3 pt-2">
            {claimableRewards.map((reward) => (
              <div
                key={reward.id}
                className="flex items-center justify-between p-4 border rounded-md hover-elevate"
                data-testid={`reward-${reward.id}`}
              >
                <div className="space-y-1">
                  <p className="font-mono font-semibold">
                    {reward.amount} {reward.token}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Earned on {new Date(reward.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    claimRewardMutation.mutate(reward.id);
                    onClaim?.(reward.id);
                  }}
                  disabled={claimRewardMutation.isPending}
                  data-testid={`button-claim-${reward.id}`}
                >
                  {claimRewardMutation.isPending ? "Claiming..." : "Claim"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h4 className="text-base font-semibold mb-4">Rewards Breakdown</h4>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">{item.name}</p>
                  <p className="font-mono text-sm font-semibold">
                    ${item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-success" />
            <h4 className="text-base font-semibold">Historical Earnings</h4>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineData}>
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
                formatter={(value: number) => [`$${value}`, "Earnings"]}
              />
              <Line
                type="monotone"
                dataKey="earnings"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--chart-2))", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-6">
        <h4 className="text-base font-semibold mb-4">Transaction History</h4>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Token</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rewards.slice(0, 10).map((reward) => (
                <TableRow key={reward.id} data-testid={`row-reward-${reward.id}`}>
                  <TableCell className="font-medium">{reward.token}</TableCell>
                  <TableCell className="text-right font-mono">
                    {reward.amount}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {new Date(reward.timestamp).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {reward.claimed ? (
                      <span className="text-xs text-muted-foreground">Claimed</span>
                    ) : reward.claimable ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => claimRewardMutation.mutate(reward.id)}
                        disabled={claimRewardMutation.isPending}
                      >
                        {claimRewardMutation.isPending ? "Claiming..." : "Claim"}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">Pending</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
