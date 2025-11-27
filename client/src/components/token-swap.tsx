import { useState, useEffect } from "react";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDown, Settings, AlertTriangle, Loader2, TrendingUp, TrendingDown, Repeat2 } from "lucide-react";
import { Slider } from "@/components/ui/slider";

interface TokenSwapProps {
  tokens?: Array<{ symbol: string; name: string; balance: string }>;
  onSwap?: (fromToken: string, toToken: string, amount: string) => void;
}

export function TokenSwap({ onSwap }: TokenSwapProps) {
  const { toast } = useToast();
  
  const { data: tokensData = [] } = useQuery<Array<{ symbol: string; name: string; balance: string }>>({
    queryKey: ["/api/tokens"],
    select: (data: any) => data.map((t: any) => ({
      symbol: t.symbol,
      name: t.name,
      balance: t.balance,
    })),
  });

  const tokens = tokensData.length > 0 ? tokensData : [
    { symbol: "ETH", name: "Ethereum", balance: "1.5432" },
    { symbol: "USDC", name: "USD Coin", balance: "1250.00" },
    { symbol: "DAI", name: "Dai", balance: "890.50" },
    { symbol: "WBTC", name: "Wrapped Bitcoin", balance: "0.0234" },
  ];
  const [mode, setMode] = useState<"buy" | "sell" | "swap">("swap");
  const [fromToken, setFromToken] = useState("ETH");
  const [toToken, setToToken] = useState("USDC");
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [slippage, setSlippage] = useState(0.5);
  const [showSettings, setShowSettings] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);

  const handleModeChange = (newMode: string) => {
    setMode(newMode as "buy" | "sell" | "swap");
    setFromAmount("");
    setToAmount("");
  };

  const priceImpact = fromAmount ? parseFloat(fromAmount) / 100 : 0;

  const { data: quoteData } = useQuery({
    queryKey: ["/api/swap/quote", fromToken, toToken, fromAmount, toAmount, mode],
    queryFn: async () => {
      if (mode === "swap" || mode === "sell") {
        if (!fromAmount || parseFloat(fromAmount) <= 0) return null;
        return await apiRequest("POST", "/api/swap/quote", {
          fromToken,
          toToken,
          fromAmount,
        });
      } else {
        if (!toAmount || parseFloat(toAmount) <= 0) return null;
        return await apiRequest("POST", "/api/swap/quote", {
          fromToken: toToken,
          toToken: fromToken,
          fromAmount: toAmount,
        });
      }
    },
    enabled: mode === "buy" 
      ? (!!toAmount && parseFloat(toAmount) > 0)
      : (!!fromAmount && parseFloat(fromAmount) > 0),
  });

  useEffect(() => {
    if ((mode === "swap" || mode === "sell") && quoteData?.toAmount) {
      setToAmount(quoteData.toAmount);
    } else if (mode === "buy" && quoteData?.toAmount) {
      setFromAmount(quoteData.toAmount);
    }
  }, [quoteData, mode]);

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    if (!value) {
      setToAmount("");
    }
  };

  const handleToAmountChange = (value: string) => {
    setToAmount(value);
    if (!value) {
      setFromAmount("");
    }
  };

  const handleSwapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
    const tempAmount = fromAmount;
    setFromAmount(toAmount);
    setToAmount(tempAmount);
  };

  const handleMaxClick = () => {
    const token = tokens.find((t) => t.symbol === fromToken);
    if (token) {
      handleFromAmountChange(token.balance);
    }
  };

  const handleMaxBuyClick = () => {
    const payToken = tokens.find((t) => t.symbol === fromToken);
    if (payToken) {
      const mockRate = fromToken === "ETH" ? 1800 : fromToken === "WBTC" ? 42000 : 1;
      const toRate = toToken === "ETH" ? 1800 : toToken === "WBTC" ? 42000 : 1;
      const maxBuyAmount = (parseFloat(payToken.balance) * mockRate / toRate).toFixed(6);
      handleToAmountChange(maxBuyAmount);
    }
  };

  const handleSwap = () => {
    setShowConfirm(true);
  };

  const swapMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/swap/execute", {
        fromToken,
        toToken,
        fromAmount,
        toAmount,
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens"] });
      toast({
        title: mode === "swap" ? "Swap Successful" : mode === "buy" ? "Purchase Successful" : "Sale Successful",
        description: mode === "swap"
          ? `Successfully swapped ${fromAmount} ${fromToken} for ${toAmount} ${toToken}`
          : mode === "buy" 
          ? `Successfully bought ${toAmount} ${toToken} for ${fromAmount} ${fromToken}`
          : `Successfully sold ${fromAmount} ${fromToken} for ${toAmount} ${toToken}`,
      });
      onSwap?.(fromToken, toToken, fromAmount);
      setShowConfirm(false);
      setFromAmount("");
      setToAmount("");
    },
    onError: () => {
      toast({
        title: mode === "swap" ? "Swap Failed" : mode === "buy" ? "Purchase Failed" : "Sale Failed",
        description: `Failed to ${mode === "swap" ? "swap" : mode === "buy" ? "buy" : "sell"} tokens. Please try again.`,
        variant: "destructive",
      });
    },
  });

  const confirmSwap = async () => {
    swapMutation.mutate();
  };

  const fromTokenData = tokens.find((t) => t.symbol === fromToken);
  const toTokenData = tokens.find((t) => t.symbol === toToken);

  return (
    <>
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="swap" data-testid="tab-swap" className="gap-2">
                <Repeat2 className="h-4 w-4" />
                Swap
              </TabsTrigger>
              <TabsTrigger value="buy" data-testid="tab-buy" className="gap-2">
                <TrendingUp className="h-4 w-4" />
                Buy
              </TabsTrigger>
              <TabsTrigger value="sell" data-testid="tab-sell" className="gap-2">
                <TrendingDown className="h-4 w-4" />
                Sell
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            data-testid="button-settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between mb-1">
            <Label className="text-xs text-muted-foreground">
              {mode === "swap" ? "From" : mode === "sell" ? "You're selling" : "You'll pay with"}
            </Label>
            <span className="text-xs text-muted-foreground">
              Balance: {fromTokenData?.balance}
            </span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="number"
                placeholder="0.0"
                value={fromAmount}
                onChange={(mode === "sell" || mode === "swap") ? (e) => handleFromAmountChange(e.target.value) : undefined}
                readOnly={mode === "buy"}
                className={`text-lg font-mono h-12 ${mode === "buy" ? "bg-muted" : ""}`}
                data-testid="input-from-amount"
              />
            </div>
            <Select value={fromToken} onValueChange={setFromToken}>
              <SelectTrigger
                className="w-32"
                data-testid="select-from-token"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tokens.map((token) => (
                  <SelectItem key={token.symbol} value={token.symbol}>
                    {token.symbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(mode === "sell" || mode === "swap") && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMaxClick}
                data-testid="button-max"
              >
                MAX
              </Button>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            variant="outline"
            size="icon"
            onClick={handleSwapTokens}
            data-testid="button-swap-direction"
            className="rounded-full"
          >
            <ArrowDown className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between mb-1">
            <Label className="text-xs text-muted-foreground">
              {mode === "swap" ? "To" : mode === "sell" ? "You'll receive" : "You're buying"}
            </Label>
            <span className="text-xs text-muted-foreground">
              Balance: {toTokenData?.balance}
            </span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                type="number"
                placeholder="0.0"
                value={toAmount}
                onChange={(mode === "buy" || mode === "swap") ? (e) => (mode === "buy" ? handleToAmountChange(e.target.value) : setToAmount(e.target.value)) : undefined}
                readOnly={mode === "sell"}
                className={`text-lg font-mono h-12 ${mode === "sell" ? "bg-muted" : ""}`}
                data-testid="input-to-amount"
              />
            </div>
            <Select value={toToken} onValueChange={setToToken}>
              <SelectTrigger
                className="w-32"
                data-testid="select-to-token"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tokens.map((token) => (
                  <SelectItem key={token.symbol} value={token.symbol}>
                    {token.symbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {mode === "buy" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMaxBuyClick}
                data-testid="button-max-buy"
              >
                MAX
              </Button>
            )}
          </div>
        </div>

        {priceImpact > 0 && (
          <div
            className={`flex items-center gap-2 p-3 rounded-md ${
              priceImpact > 3
                ? "bg-destructive/10 text-destructive"
                : priceImpact > 1
                  ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-500"
                  : "bg-muted text-muted-foreground"
            }`}
          >
            {priceImpact > 1 && <AlertTriangle className="h-4 w-4" />}
            <span className="text-sm">
              Price Impact: {priceImpact.toFixed(2)}%
            </span>
          </div>
        )}

        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Slippage Tolerance</span>
            <span className="font-mono">{slippage}%</span>
          </div>
          {fromAmount && toAmount && (
            <>
              <div className="flex justify-between">
                <span>Minimum Received</span>
                <span className="font-mono">
                  {(parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6)} {toToken}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Network Fee</span>
                <span className="font-mono">~$0.50</span>
              </div>
            </>
          )}
        </div>

        <Button
          className="w-full"
          onClick={handleSwap}
          disabled={mode === "buy" 
            ? (!toAmount || parseFloat(toAmount) <= 0)
            : (!fromAmount || parseFloat(fromAmount) <= 0)}
          data-testid="button-swap"
        >
          {mode === "swap" ? (
            <>
              <Repeat2 className="h-4 w-4 mr-2" />
              Swap
            </>
          ) : mode === "buy" ? (
            <>
              <TrendingUp className="h-4 w-4 mr-2" />
              Buy {toToken}
            </>
          ) : (
            <>
              <TrendingDown className="h-4 w-4 mr-2" />
              Sell {fromToken}
            </>
          )}
        </Button>
      </Card>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent data-testid="dialog-settings">
          <DialogHeader>
            <DialogTitle>Swap Settings</DialogTitle>
            <DialogDescription>
              Adjust slippage tolerance for your swap
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Slippage Tolerance: {slippage}%</Label>
              <Slider
                value={[slippage]}
                onValueChange={(value) => setSlippage(value[0])}
                min={0.1}
                max={5}
                step={0.1}
                data-testid="slider-slippage"
              />
              <div className="flex gap-2">
                {[0.5, 1, 3].map((value) => (
                  <Button
                    key={value}
                    variant="outline"
                    size="sm"
                    onClick={() => setSlippage(value)}
                    data-testid={`button-slippage-${value}`}
                  >
                    {value}%
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent data-testid="dialog-confirm">
          <DialogHeader>
            <DialogTitle>
              {mode === "swap" ? "Confirm Swap" : mode === "buy" ? `Confirm Buy ${toToken}` : `Confirm Sell ${fromToken}`}
            </DialogTitle>
            <DialogDescription>
              Review your {mode === "swap" ? "swap" : mode === "buy" ? "purchase" : "sale"} details before confirming
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">From</span>
                <span className="font-mono font-semibold">
                  {fromAmount} {fromToken}
                </span>
              </div>
              <div className="flex justify-center">
                <ArrowDown className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">To</span>
                <span className="font-mono font-semibold">
                  {toAmount} {toToken}
                </span>
              </div>
            </div>
            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price Impact</span>
                <span
                  className={
                    priceImpact > 3
                      ? "text-destructive"
                      : priceImpact > 1
                        ? "text-yellow-600 dark:text-yellow-500"
                        : ""
                  }
                >
                  {priceImpact.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Minimum Received</span>
                <span className="font-mono">
                  {(parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6)} {toToken}
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirm(false)}
              disabled={isSwapping}
              data-testid="button-cancel-swap"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmSwap}
              disabled={swapMutation.isPending}
              data-testid="button-confirm-swap"
            >
              {swapMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {mode === "swap" ? "Swapping..." : mode === "buy" ? "Buying..." : "Selling..."}
                </>
              ) : (
                <>
                  {mode === "swap" ? <Repeat2 className="h-4 w-4 mr-2" /> : mode === "buy" ? <TrendingUp className="h-4 w-4 mr-2" /> : <TrendingDown className="h-4 w-4 mr-2" />}
                  {mode === "swap" ? "Confirm Swap" : mode === "buy" ? `Confirm Buy` : `Confirm Sell`}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
