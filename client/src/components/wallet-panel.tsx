import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Wallet, ChevronDown, Power } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

interface WalletPanelProps {
  isConnected?: boolean;
  address?: string;
  balance?: string;
  network?: string;
  gaslessEnabled?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onNetworkChange?: (network: string) => void;
  onGaslessToggle?: (enabled: boolean) => void;
}

export function WalletPanel({
  isConnected = false,
  address = "",
  balance = "0.00",
  network = "ethereum",
  gaslessEnabled = false,
  onConnect,
  onDisconnect,
  onNetworkChange,
  onGaslessToggle,
}: WalletPanelProps) {
  const formatAddress = (addr: string) => {
    if (!addr) return "";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <Card className="p-6 space-y-6 sticky top-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Wallet</h3>
        </div>
        <ThemeToggle />
      </div>

      {isConnected ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-success/10 text-success border-success/20"
                data-testid="badge-connected"
              >
                <div className="w-2 h-2 rounded-full bg-success mr-1.5" />
                Connected
              </Badge>
              <span
                className="text-xs text-muted-foreground font-mono"
                data-testid="text-address"
              >
                {formatAddress(address)}
              </span>
            </div>

            <div className="pt-4">
              <p className="text-xs text-muted-foreground mb-1">Total Balance</p>
              <p
                className="text-3xl font-mono font-semibold"
                data-testid="text-balance"
              >
                ${balance}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="network-select" className="text-xs text-muted-foreground">
                Network
              </Label>
              <Select value={network} onValueChange={onNetworkChange}>
                <SelectTrigger
                  id="network-select"
                  data-testid="select-network"
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ethereum">Ethereum</SelectItem>
                  <SelectItem value="polygon">Polygon</SelectItem>
                  <SelectItem value="bsc">BSC</SelectItem>
                  <SelectItem value="arbitrum">Arbitrum</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label
                htmlFor="gasless-toggle"
                className="text-sm cursor-pointer"
              >
                Gasless Transactions
              </Label>
              <Switch
                id="gasless-toggle"
                data-testid="switch-gasless"
                checked={gaslessEnabled}
                onCheckedChange={onGaslessToggle}
              />
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={onDisconnect}
            data-testid="button-disconnect"
          >
            <Power className="h-4 w-4 mr-2" />
            Disconnect
          </Button>
        </>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            Connect your wallet to access DeFi features
          </p>
          <Button
            className="w-full"
            onClick={onConnect}
            data-testid="button-connect"
          >
            <Wallet className="h-4 w-4 mr-2" />
            Connect Wallet
          </Button>
        </div>
      )}
    </Card>
  );
}
