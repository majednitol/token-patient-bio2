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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp, DollarSign, Loader2, CheckCircle2 } from "lucide-react";

interface ArbitrageOpportunity {
  id: string;
  token: string;
  pool1: string;
  pool2: string;
  price1: string;
  price2: string;
  priceDifference: number;
  profit: string;
}

interface ArbitrageHistory {
  id: string;
  token: string;
  loanAmount: string;
  profit: string;
  fee: string;
  netProfit: string;
  status: string;
  timestamp: string;
}

export function FlashLoanArbitrage() {
  const { toast } = useToast();
  const [selectedToken, setSelectedToken] = useState("ETH");
  const [loanAmount, setLoanAmount] = useState("");
  const [opportunities] = useState<ArbitrageOpportunity[]>([
    {
      id: "1",
      token: "ETH",
      pool1: "Uniswap V3",
      pool2: "SushiSwap",
      price1: "2420.50",
      price2: "2428.75",
      priceDifference: 0.34,
      profit: "82.50",
    },
    {
      id: "2",
      token: "USDC",
      pool1: "Curve",
      pool2: "Balancer",
      price1: "0.9998",
      price2: "1.0002",
      priceDifference: 0.04,
      profit: "1200.00",
    },
    {
      id: "3",
      token: "DAI",
      pool1: "Aave",
      pool2: "Compound",
      price1: "0.9995",
      price2: "1.0005",
      priceDifference: 0.10,
      profit: "500.00",
    },
  ]);

  const { data: history = [] } = useQuery<ArbitrageHistory[]>({
    queryKey: ["/api/arbitrage/history"],
    select: (data: any) => data || [],
  });

  const arbitrageMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/arbitrage/execute", {
        token: selectedToken,
        loanAmount,
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/arbitrage/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens"] });
      toast({
        title: "Arbitrage Executed",
        description: `Executed flash loan arbitrage with ${data.netProfit || "0"} ${selectedToken} profit`,
      });
      setLoanAmount("");
    },
    onError: () => {
      toast({
        title: "Arbitrage Failed",
        description: "Failed to execute arbitrage. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleExecute = () => {
    if (!loanAmount || parseFloat(loanAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid loan amount.",
        variant: "destructive",
      });
      return;
    }
    arbitrageMutation.mutate();
  };

  const topOpportunity = opportunities.find((op) => op.token === selectedToken);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold">Flash Loan Arbitrage</h3>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Token</Label>
            <Select value={selectedToken} onValueChange={setSelectedToken}>
              <SelectTrigger data-testid="select-arbitrage-token">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["ETH", "USDC", "DAI", "WBTC"].map((token) => (
                  <SelectItem key={token} value={token}>
                    {token}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {topOpportunity && (
            <div className="bg-muted/50 p-4 rounded-md space-y-2 border border-blue-200 dark:border-blue-900">
              <div className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                Top Opportunity
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pools:</span>
                  <span className="font-mono">
                    {topOpportunity.pool1} ↔ {topOpportunity.pool2}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price Difference:</span>
                  <span className="font-mono text-green-600 dark:text-green-400 font-semibold">
                    +{topOpportunity.priceDifference}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Profit:</span>
                  <span className="font-mono font-semibold">
                    {topOpportunity.profit} {selectedToken}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Loan Amount</Label>
            <Input
              type="number"
              placeholder="Enter flash loan amount"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="text-lg font-mono h-12"
              data-testid="input-loan-amount"
            />
            <p className="text-xs text-muted-foreground">
              Flash loan fee: 0.05%
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Flash Loan Fee (0.05%):</span>
              <span className="font-mono">
                {loanAmount
                  ? (parseFloat(loanAmount) * 0.0005).toFixed(6)
                  : "0.000000"}{" "}
                {selectedToken}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Profit:</span>
              <span className="font-mono font-semibold text-green-600 dark:text-green-400">
                {topOpportunity ? topOpportunity.profit : "0.00"} {selectedToken}
              </span>
            </div>
            <div className="border-t pt-2 flex justify-between">
              <span className="font-semibold text-muted-foreground">Net Profit:</span>
              <span className="font-mono font-semibold text-green-600 dark:text-green-400">
                {loanAmount && topOpportunity
                  ? (
                      parseFloat(topOpportunity.profit) -
                      parseFloat(loanAmount) * 0.0005
                    ).toFixed(6)
                  : "0.000000"}{" "}
                {selectedToken}
              </span>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleExecute}
            disabled={!loanAmount || parseFloat(loanAmount) <= 0 || arbitrageMutation.isPending}
            data-testid="button-execute-arbitrage"
          >
            {arbitrageMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Executing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Execute Flash Loan Arbitrage
              </>
            )}
          </Button>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
            <h3 className="text-lg font-semibold">Arbitrage History</h3>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-mono text-xs">Token</TableHead>
                  <TableHead className="font-mono text-xs">Profit</TableHead>
                  <TableHead className="font-mono text-xs">Fee</TableHead>
                  <TableHead className="font-mono text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length > 0 ? (
                  history.slice(0, 5).map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-mono text-sm">
                        {entry.token}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-green-600 dark:text-green-400 font-semibold">
                        +{entry.netProfit}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {entry.fee}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-green-600 dark:bg-green-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {entry.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                      No arbitrage history yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-md border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-muted-foreground">
              Flash loan arbitrage exploits price differences across pools using uncollateralized loans that must be repaid within the same transaction, ensuring zero risk.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
