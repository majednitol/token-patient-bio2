import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Droplets, TrendingUp, DollarSign, Percent } from "lucide-react";

interface Pool {
  id: string;
  pair: string;
  tvl: string;
  volume24h: string;
  apr: string;
  userLiquidity: string;
  userShare: string;
  feesEarned: string;
}

interface LiquidityDashboardProps {
  pools?: Pool[];
  onAddLiquidity?: (poolId: string, amount0: string, amount1: string) => void;
  onRemoveLiquidity?: (poolId: string, percentage: number) => void;
}

export function LiquidityDashboard({ onAddLiquidity, onRemoveLiquidity }: LiquidityDashboardProps) {
  const { toast } = useToast();
  
  const { data: poolsData = [] } = useQuery<Pool[]>({
    queryKey: ["/api/pools"],
    select: (data: any) => data.map((p: any) => ({
      id: p.id,
      pair: `${p.token0Symbol}/${p.token1Symbol}`,
      tvl: parseFloat(p.tvl).toLocaleString(),
      volume24h: parseFloat(p.volume24h).toLocaleString(),
      apr: p.apr,
      userLiquidity: p.userLiquidity,
      userShare: p.userShare,
      feesEarned: p.feesEarned,
    })),
  });

  const pools = poolsData.length > 0 ? poolsData : [
    {
      id: "1",
      pair: "ETH/USDC",
      tvl: "125,450,000",
      volume24h: "45,230,000",
      apr: "23.5",
      userLiquidity: "5,420",
      userShare: "0.0043",
      feesEarned: "126.50",
    },
    {
      id: "2",
      pair: "WBTC/ETH",
      tvl: "89,320,000",
      volume24h: "32,100,000",
      apr: "18.2",
      userLiquidity: "0",
      userShare: "0",
      feesEarned: "0",
    },
  ];
  const [selectedPool, setSelectedPool] = useState(pools[0]?.id || "");
  const [amount0, setAmount0] = useState("");
  const [amount1, setAmount1] = useState("");
  const [removePercentage, setRemovePercentage] = useState(25);

  const currentPool = pools.find((p) => p.id === selectedPool);
  const addLiquidityMutation = useMutation({
    mutationFn: async ({ poolId, amount0, amount1 }: { poolId: string; amount0: string; amount1: string }) => {
      return await apiRequest("POST", `/api/pools/${poolId}/add`, { amount0, amount1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pools"] });
      toast({
        title: "Liquidity Added",
        description: "Successfully added liquidity to the pool.",
      });
      onAddLiquidity?.(selectedPool, amount0, amount1);
      setAmount0("");
      setAmount1("");
    },
    onError: () => {
      toast({
        title: "Failed to Add Liquidity",
        description: "Could not add liquidity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeLiquidityMutation = useMutation({
    mutationFn: async ({ poolId, percentage }: { poolId: string; percentage: number }) => {
      return await apiRequest("POST", `/api/pools/${poolId}/remove`, { percentage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pools"] });
      toast({
        title: "Liquidity Removed",
        description: "Successfully removed liquidity from the pool.",
      });
      onRemoveLiquidity?.(selectedPool, removePercentage);
    },
    onError: () => {
      toast({
        title: "Failed to Remove Liquidity",
        description: "Could not remove liquidity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const userPositions = pools.filter((p) => parseFloat(p.userLiquidity) > 0);

  const stats = [
    {
      label: "TVL",
      value: `$${currentPool?.tvl || "0"}`,
      icon: DollarSign,
      color: "text-primary",
    },
    {
      label: "24h Volume",
      value: `$${currentPool?.volume24h || "0"}`,
      icon: TrendingUp,
      color: "text-chart-2",
    },
    {
      label: "Your Share",
      value: `${currentPool?.userShare || "0"}%`,
      icon: Percent,
      color: "text-chart-3",
    },
    {
      label: "Fees Earned",
      value: `$${currentPool?.feesEarned || "0"}`,
      icon: Droplets,
      color: "text-success",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Droplets className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Liquidity Pools</h3>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Select Pool</Label>
          <Select value={selectedPool} onValueChange={setSelectedPool}>
            <SelectTrigger data-testid="select-pool">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pools.map((pool) => (
                <SelectItem key={pool.id} value={pool.id}>
                  <div className="flex items-center gap-2">
                    <span>{pool.pair}</span>
                    <Badge variant="outline" className="text-xs">
                      {pool.apr}% APR
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <Icon className={`h-3.5 w-3.5 ${stat.color}`} />
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
                <p className="text-lg font-mono font-semibold" data-testid={`text-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <Tabs defaultValue="add" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="add" data-testid="tab-add">
              Add Liquidity
            </TabsTrigger>
            <TabsTrigger value="remove" data-testid="tab-remove">
              Remove Liquidity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="add" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  {currentPool?.pair.split("/")[0]} Amount
                </Label>
                <Input
                  type="number"
                  placeholder="0.0"
                  value={amount0}
                  onChange={(e) => setAmount0(e.target.value)}
                  className="font-mono"
                  data-testid="input-amount-0"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  {currentPool?.pair.split("/")[1]} Amount
                </Label>
                <Input
                  type="number"
                  placeholder="0.0"
                  value={amount1}
                  onChange={(e) => setAmount1(e.target.value)}
                  className="font-mono"
                  data-testid="input-amount-1"
                />
              </div>

              <div className="bg-muted p-3 rounded-md space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Projected APR</span>
                  <span className="font-mono font-semibold text-success">
                    {currentPool?.apr}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Share of Pool</span>
                  <span className="font-mono">
                    {amount0 && amount1 ? "0.0012%" : "0%"}
                  </span>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => addLiquidityMutation.mutate({ poolId: selectedPool, amount0, amount1 })}
                disabled={!amount0 || !amount1 || addLiquidityMutation.isPending}
                data-testid="button-add-liquidity"
              >
                {addLiquidityMutation.isPending ? "Adding..." : "Add Liquidity"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="remove" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs text-muted-foreground">
                    Remove Percentage
                  </Label>
                  <span className="text-sm font-mono font-semibold">
                    {removePercentage}%
                  </span>
                </div>
                <div className="flex gap-2">
                  {[25, 50, 75, 100].map((percent) => (
                    <Button
                      key={percent}
                      variant={removePercentage === percent ? "default" : "outline"}
                      size="sm"
                      onClick={() => setRemovePercentage(percent)}
                      className="flex-1"
                      data-testid={`button-remove-${percent}`}
                    >
                      {percent}%
                    </Button>
                  ))}
                </div>
              </div>

              <div className="bg-muted p-3 rounded-md space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">You will receive</span>
                </div>
                <div className="flex justify-between">
                  <span>{currentPool?.pair.split("/")[0]}</span>
                  <span className="font-mono font-semibold">
                    {((parseFloat(currentPool?.userLiquidity || "0") * removePercentage) / 100 / 2).toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{currentPool?.pair.split("/")[1]}</span>
                  <span className="font-mono font-semibold">
                    {((parseFloat(currentPool?.userLiquidity || "0") * removePercentage) / 100 / 2).toFixed(4)}
                  </span>
                </div>
              </div>

              <Button
                className="w-full"
                variant="destructive"
                onClick={() => removeLiquidityMutation.mutate({ poolId: selectedPool, percentage: removePercentage })}
                disabled={!currentPool || parseFloat(currentPool.userLiquidity) <= 0 || removeLiquidityMutation.isPending}
                data-testid="button-remove-liquidity"
              >
                {removeLiquidityMutation.isPending ? "Removing..." : "Remove Liquidity"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {userPositions.length > 0 && (
        <Card className="p-6">
          <h4 className="text-base font-semibold mb-4">Your Positions</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pool</TableHead>
                  <TableHead className="text-right">Liquidity</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                  <TableHead className="text-right">APR</TableHead>
                  <TableHead className="text-right">Fees Earned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userPositions.map((pool) => (
                  <TableRow key={pool.id} data-testid={`row-position-${pool.id}`}>
                    <TableCell className="font-medium">{pool.pair}</TableCell>
                    <TableCell className="text-right font-mono">
                      ${pool.userLiquidity}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {pool.userShare}%
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="text-success border-success/20 bg-success/10">
                        {pool.apr}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-success">
                      ${pool.feesEarned}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
