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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Network, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface BridgeTransaction {
  id: string;
  fromChain: string;
  toChain: string;
  token: string;
  amount: string;
  fee: string;
  status: "pending" | "processing" | "completed" | "failed";
  currentStep: number;
  timestamp: string;
}

interface BridgeUIProps {
  transactions?: BridgeTransaction[];
  onBridge?: (
    fromChain: string,
    toChain: string,
    token: string,
    amount: string
  ) => void;
}

const chains = [
  { value: "ethereum", label: "Ethereum" },
  { value: "polygon", label: "Polygon" },
  { value: "bsc", label: "BSC" },
  { value: "arbitrum", label: "Arbitrum" },
  { value: "optimism", label: "Optimism" },
];

const tokens = [
  { value: "ETH", label: "ETH" },
  { value: "USDC", label: "USDC" },
  { value: "USDT", label: "USDT" },
  { value: "DAI", label: "DAI" },
];

const BRIDGE_STEPS = [
  "Initiated",
  "Locked on Source",
  "Validated",
  "Minted on Destination",
  "Complete",
];

export function BridgeUI({ onBridge }: BridgeUIProps) {
  const { toast } = useToast();
  const [fromChain, setFromChain] = useState("ethereum");
  const [toChain, setToChain] = useState("polygon");
  const [token, setToken] = useState("USDC");
  const [amount, setAmount] = useState("");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<BridgeTransaction | null>(null);

  const { data: transactionsData = [] } = useQuery<BridgeTransaction[]>({
    queryKey: ["/api/bridge/transactions"],
    select: (data: any) => data.map((t: any) => ({
      ...t,
      token: t.tokenSymbol,
      timestamp: new Date(t.timestamp).toISOString(),
    })),
  });

  const transactions = transactionsData.length > 0 ? transactionsData : [
    {
      id: "1",
      fromChain: "ethereum",
      toChain: "polygon",
      token: "USDC",
      amount: "1000",
      fee: "5.50",
      status: "completed",
      currentStep: 5,
      timestamp: "2024-11-20T10:30:00Z",
    },
    {
      id: "2",
      fromChain: "polygon",
      toChain: "bsc",
      token: "ETH",
      amount: "0.5",
      fee: "2.20",
      status: "processing",
      currentStep: 3,
      timestamp: "2024-11-22T14:15:00Z",
    },
  ];

  const bridgeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/bridge/transfer", {
        fromChain,
        toChain,
        token,
        amount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bridge/transactions"] });
      toast({
        title: "Bridge Transfer Initiated",
        description: `Successfully initiated transfer of ${amount} ${token} from ${fromChain} to ${toChain}.`,
      });
      onBridge?.(fromChain, toChain, token, amount);
      setAmount("");
    },
    onError: () => {
      toast({
        title: "Bridge Failed",
        description: "Failed to initiate bridge transfer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const estimatedFee = amount ? (parseFloat(amount) * 0.005).toFixed(2) : "0.00";
  const estimatedTime = fromChain === toChain ? "N/A" : "5-10 minutes";

  const handleBridge = () => {
    bridgeMutation.mutate();
  };

  const handleSwapChains = () => {
    const temp = fromChain;
    setFromChain(toChain);
    setToChain(temp);
  };

  const viewTransactionStatus = (transaction: BridgeTransaction) => {
    setSelectedTransaction(transaction);
    setShowStatusModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success/10 text-success border-success/20";
      case "processing":
        return "bg-primary/10 text-primary border-primary/20";
      case "failed":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <div className="space-y-6">
        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Cross-Chain Bridge</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">From Chain</Label>
              <Select value={fromChain} onValueChange={setFromChain}>
                <SelectTrigger data-testid="select-from-chain">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chains.map((chain) => (
                    <SelectItem key={chain.value} value={chain.value}>
                      {chain.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">To Chain</Label>
              <Select value={toChain} onValueChange={setToChain}>
                <SelectTrigger data-testid="select-to-chain">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chains.map((chain) => (
                    <SelectItem key={chain.value} value={chain.value}>
                      {chain.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={handleSwapChains}
              data-testid="button-swap-chains"
              className="rounded-full"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Token</Label>
              <Select value={token} onValueChange={setToken}>
                <SelectTrigger data-testid="select-token">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tokens.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Amount</Label>
              <Input
                type="number"
                placeholder="0.0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="font-mono"
                data-testid="input-amount"
              />
            </div>
          </div>

          <div className="bg-muted p-4 rounded-md space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bridge Fee</span>
              <span className="font-mono">${estimatedFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Time</span>
              <span className="font-mono">{estimatedTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">You will receive</span>
              <span className="font-mono font-semibold">
                {amount ? (parseFloat(amount) - parseFloat(estimatedFee)).toFixed(4) : "0.0000"}{" "}
                {token}
              </span>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleBridge}
            disabled={
              !amount ||
              parseFloat(amount) <= 0 ||
              fromChain === toChain ||
              bridgeMutation.isPending
            }
            data-testid="button-bridge"
          >
            {bridgeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Bridging...
              </>
            ) : (
              "Bridge Tokens"
            )}
          </Button>
        </Card>

        <Card className="p-6">
          <h4 className="text-base font-semibold mb-4">Recent Transfers</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Route</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Fee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm capitalize">{tx.fromChain}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm capitalize">{tx.toChain}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{tx.token}</TableCell>
                    <TableCell className="text-right font-mono">
                      {tx.amount}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      ${tx.fee}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className={getStatusColor(tx.status)}>
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewTransactionStatus(tx)}
                        data-testid={`button-view-${tx.id}`}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      <Dialog open={showStatusModal} onOpenChange={setShowStatusModal}>
        <DialogContent data-testid="dialog-status">
          <DialogHeader>
            <DialogTitle>Bridge Transaction Status</DialogTitle>
            <DialogDescription>
              Track your cross-chain transfer progress
            </DialogDescription>
          </DialogHeader>

          {selectedTransaction && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">From</p>
                  <p className="font-semibold capitalize">
                    {selectedTransaction.fromChain}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">To</p>
                  <p className="font-semibold capitalize">
                    {selectedTransaction.toChain}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Amount</p>
                  <p className="font-mono font-semibold">
                    {selectedTransaction.amount} {selectedTransaction.token}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Status</p>
                  <Badge
                    variant="outline"
                    className={getStatusColor(selectedTransaction.status)}
                  >
                    {selectedTransaction.status}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">Transfer Progress</span>
                  <span className="text-muted-foreground">
                    Step {selectedTransaction.currentStep} of {BRIDGE_STEPS.length}
                  </span>
                </div>
                <Progress
                  value={(selectedTransaction.currentStep / BRIDGE_STEPS.length) * 100}
                  className="h-2"
                />
                <div className="space-y-3">
                  {BRIDGE_STEPS.map((step, index) => {
                    const stepNumber = index + 1;
                    const isCompleted = stepNumber <= selectedTransaction.currentStep;
                    const isCurrent = stepNumber === selectedTransaction.currentStep;

                    return (
                      <div
                        key={step}
                        className="flex items-center gap-3"
                        data-testid={`step-${stepNumber}`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />
                        ) : isCurrent ? (
                          <Loader2 className="h-5 w-5 text-primary animate-spin flex-shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p
                            className={`text-sm ${
                              isCompleted || isCurrent
                                ? "font-medium"
                                : "text-muted-foreground"
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-xs text-muted-foreground">
                Transaction ID: {selectedTransaction.id}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
