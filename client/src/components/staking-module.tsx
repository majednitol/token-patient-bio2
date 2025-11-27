import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Coins, Clock, TrendingUp } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface StakePosition {
  id: string;
  amount: string;
  token: string;
  startDate: string;
  unlockTime: string;
  rewards: string;
  apr: string;
  status: string;
}

interface StakingModuleProps {
  positions?: StakePosition[];
  onStake?: (amount: string, duration: number) => void;
  onUnstake?: (positionId: string) => void;
  onClaim?: (positionId: string) => void;
}

const earningsData = [
  { date: "Jan", amount: 120 },
  { date: "Feb", amount: 280 },
  { date: "Mar", amount: 450 },
  { date: "Apr", amount: 620 },
  { date: "May", amount: 890 },
  { date: "Jun", amount: 1240 },
  { date: "Jul", amount: 1580 },
];

export function StakingModule({ onStake, onUnstake, onClaim }: StakingModuleProps) {
  const { toast } = useToast();
  
  const { data: positionsData = [] } = useQuery<StakePosition[]>({
    queryKey: ["/api/staking/positions"],
    select: (data: any) => data.map((p: any) => ({
      ...p,
      token: p.tokenSymbol,
      startDate: new Date(p.startDate).toISOString().split('T')[0],
      unlockTime: new Date(p.unlockTime).toISOString().split('T')[0],
    })),
  });

  const positions = positionsData.length > 0 ? positionsData : [
    {
      id: "1",
      amount: "1000",
      token: "ETH",
      startDate: "2024-01-15",
      unlockTime: "2024-07-15",
      rewards: "45.50",
      apr: "15.2",
      status: "active",
    },
    {
      id: "2",
      amount: "5000",
      token: "USDC",
      startDate: "2024-02-01",
      unlockTime: "2024-08-01",
      rewards: "125.00",
      apr: "12.5",
      status: "active",
    },
  ];
  const [stakeAmount, setStakeAmount] = useState("");
  const [stakeDuration, setStakeDuration] = useState(180);
  const [chartPeriod, setChartPeriod] = useState<"7" | "30" | "90">("30");

  const estimatedRewards =
    stakeAmount && stakeDuration
      ? (parseFloat(stakeAmount) * 0.15 * (stakeDuration / 365)).toFixed(2)
      : "0.00";

  const totalStaked = positions.reduce(
    (sum, pos) => sum + parseFloat(pos.amount),
    0
  );
  const totalRewards = positions.reduce(
    (sum, pos) => sum + parseFloat(pos.rewards),
    0
  );

  const stakeMutation = useMutation({
    mutationFn: async ({ amount, duration }: { amount: string; duration: number }) => {
      return await apiRequest("POST", "/api/staking/stake", { amount, duration });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staking/positions"] });
      toast({
        title: "Stake Successful",
        description: "Successfully staked your tokens.",
      });
      onStake?.(stakeAmount, stakeDuration);
      setStakeAmount("");
    },
    onError: () => {
      toast({
        title: "Stake Failed",
        description: "Failed to stake tokens. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unstakeMutation = useMutation({
    mutationFn: async (positionId: string) => {
      return await apiRequest("POST", `/api/staking/unstake/${positionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staking/positions"] });
      toast({
        title: "Unstake Successful",
        description: "Successfully unstaked your tokens.",
      });
    },
    onError: () => {
      toast({
        title: "Unstake Failed",
        description: "Failed to unstake tokens. Please try again.",
        variant: "destructive",
      });
    },
  });

  const claimMutation = useMutation({
    mutationFn: async (positionId: string) => {
      return await apiRequest("POST", `/api/staking/claim/${positionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staking/positions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rewards"] });
      toast({
        title: "Claim Successful",
        description: "Successfully claimed your rewards.",
      });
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="h-4 w-4 text-primary" />
            <p className="text-xs text-muted-foreground">Total Staked</p>
          </div>
          <p className="text-2xl font-mono font-semibold" data-testid="text-total-staked">
            ${totalStaked.toLocaleString()}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-success" />
            <p className="text-xs text-muted-foreground">Total Rewards</p>
          </div>
          <p className="text-2xl font-mono font-semibold text-success" data-testid="text-total-rewards">
            ${totalRewards.toLocaleString()}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-chart-3" />
            <p className="text-xs text-muted-foreground">Active Stakes</p>
          </div>
          <p className="text-2xl font-mono font-semibold" data-testid="text-active-stakes">
            {positions.filter((p) => p.status === "active").length}
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <Tabs defaultValue="stake" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="stake" data-testid="tab-stake">
              Stake
            </TabsTrigger>
            <TabsTrigger value="unstake" data-testid="tab-unstake">
              Unstake
            </TabsTrigger>
            <TabsTrigger value="claim" data-testid="tab-claim">
              Claim
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stake" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Stake Amount (ETH)
                </Label>
                <Input
                  type="number"
                  placeholder="0.0"
                  value={stakeAmount}
                  onChange={(e) => setStakeAmount(e.target.value)}
                  className="font-mono"
                  data-testid="input-stake-amount"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-muted-foreground">
                    Lock Duration (Days)
                  </Label>
                  <span className="text-sm font-mono font-semibold">
                    {stakeDuration} days
                  </span>
                </div>
                <div className="flex gap-2">
                  {[90, 180, 365].map((days) => (
                    <Button
                      key={days}
                      variant={stakeDuration === days ? "default" : "outline"}
                      size="sm"
                      onClick={() => setStakeDuration(days)}
                      className="flex-1"
                      data-testid={`button-duration-${days}`}
                    >
                      {days}d
                    </Button>
                  ))}
                </div>
              </div>

              <div className="bg-muted p-4 rounded-md space-y-2">
                <h4 className="text-sm font-semibold">Staking Calculator</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated APR</span>
                    <span className="font-mono font-semibold text-success">
                      15.0%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Estimated Rewards
                    </span>
                    <span className="font-mono font-semibold">
                      {estimatedRewards} ETH
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unlock Date</span>
                    <span className="font-mono">
                      {new Date(
                        Date.now() + stakeDuration * 24 * 60 * 60 * 1000
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => stakeMutation.mutate({ amount: stakeAmount, duration: stakeDuration })}
                disabled={!stakeAmount || parseFloat(stakeAmount) <= 0 || stakeMutation.isPending}
                data-testid="button-stake"
              >
                {stakeMutation.isPending ? "Staking..." : "Stake ETH"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="unstake" className="space-y-4 mt-4">
            {positions.length > 0 ? (
              <div className="space-y-3">
                {positions.map((position) => (
                  <div
                    key={position.id}
                    className="flex items-center justify-between p-4 border rounded-md"
                    data-testid={`position-${position.id}`}
                  >
                    <div className="space-y-1">
                      <p className="font-mono font-semibold">
                        {position.amount} {position.token}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Unlocks: {new Date(position.unlockTime).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => unstakeMutation.mutate(position.id)}
                      disabled={unstakeMutation.isPending}
                      data-testid={`button-unstake-${position.id}`}
                    >
                      {unstakeMutation.isPending ? "Unstaking..." : "Unstake"}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No active stakes
              </p>
            )}
          </TabsContent>

          <TabsContent value="claim" className="space-y-4 mt-4">
            {positions.length > 0 ? (
              <div className="space-y-3">
                {positions.map((position) => (
                  <div
                    key={position.id}
                    className="flex items-center justify-between p-4 border rounded-md"
                  >
                    <div className="space-y-1">
                      <p className="font-mono font-semibold text-success">
                        {position.rewards} {position.token}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        From {position.amount} {position.token} stake
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => claimMutation.mutate(position.id)}
                      disabled={claimMutation.isPending}
                      data-testid={`button-claim-${position.id}`}
                    >
                      {claimMutation.isPending ? "Claiming..." : "Claim"}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No rewards to claim
              </p>
            )}
          </TabsContent>
        </Tabs>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-base font-semibold">Earnings Over Time</h4>
          <div className="flex gap-2">
            {(["7", "30", "90"] as const).map((period) => (
              <Button
                key={period}
                variant={chartPeriod === period ? "default" : "outline"}
                size="sm"
                onClick={() => setChartPeriod(period)}
                data-testid={`button-period-${period}`}
              >
                {period}d
              </Button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={earningsData}>
            <defs>
              <linearGradient id="earnings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
            </defs>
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
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              fill="url(#earnings)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6">
        <h4 className="text-base font-semibold mb-4">Active Stakes</h4>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>Unlock Time</TableHead>
                <TableHead className="text-right">Rewards</TableHead>
                <TableHead className="text-right">APR</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {positions.map((position) => (
                <TableRow key={position.id} data-testid={`row-stake-${position.id}`}>
                  <TableCell className="font-mono font-medium">
                    {position.amount} {position.token}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {new Date(position.startDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {new Date(position.unlockTime).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right font-mono text-success">
                    {position.rewards}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="text-success border-success/20 bg-success/10">
                      {position.apr}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline">
                      {position.status}
                    </Badge>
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
