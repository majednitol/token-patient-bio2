import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WalletPanel } from "@/components/wallet-panel";
import { TokenSwap } from "@/components/token-swap";
import { LiquidityDashboard } from "@/components/liquidity-dashboard";
import { StakingModule } from "@/components/staking-module";
import { RewardsSection } from "@/components/rewards-section";
import { GovernanceInterface } from "@/components/governance-interface";
import { BridgeUI } from "@/components/bridge-ui";
import { FlashLoanArbitrage } from "@/components/flash-loan-arbitrage";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeftRight,
  Droplets,
  Coins,
  Gift,
  Vote,
  Network,
  Zap,
} from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const [network, setNetwork] = useState("ethereum");
  const [gaslessEnabled, setGaslessEnabled] = useState(false);

  const { data: wallet } = useQuery({
    queryKey: ["/api/wallet"],
  });

  const connectWalletMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/wallet/connect", {
        address: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
        balance: "12450.50",
        network,
        gaslessEnabled,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been connected successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConnectWallet = () => {
    connectWalletMutation.mutate();
  };

  const handleDisconnectWallet = () => {
    queryClient.setQueryData(["/api/wallet"], {
      isConnected: false,
      address: "",
      balance: "0.00",
      network: "ethereum",
      gaslessEnabled: false,
    });
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 md:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">DeFi Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Manage your decentralized finance operations
              </p>
            </div>

            <Tabs defaultValue="swap" className="w-full">
              <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 h-auto">
                <TabsTrigger value="swap" className="gap-2" data-testid="tab-swap">
                  <ArrowLeftRight className="h-4 w-4" />
                  <span className="hidden sm:inline">Trade</span>
                </TabsTrigger>
                <TabsTrigger value="arbitrage" className="gap-2" data-testid="tab-arbitrage">
                  <Zap className="h-4 w-4" />
                  <span className="hidden sm:inline">Arbitrage</span>
                </TabsTrigger>
                <TabsTrigger value="liquidity" className="gap-2" data-testid="tab-liquidity">
                  <Droplets className="h-4 w-4" />
                  <span className="hidden sm:inline">Liquidity</span>
                </TabsTrigger>
                <TabsTrigger value="staking" className="gap-2" data-testid="tab-staking">
                  <Coins className="h-4 w-4" />
                  <span className="hidden sm:inline">Staking</span>
                </TabsTrigger>
                <TabsTrigger value="rewards" className="gap-2" data-testid="tab-rewards">
                  <Gift className="h-4 w-4" />
                  <span className="hidden sm:inline">Rewards</span>
                </TabsTrigger>
                <TabsTrigger value="governance" className="gap-2" data-testid="tab-governance">
                  <Vote className="h-4 w-4" />
                  <span className="hidden sm:inline">Governance</span>
                </TabsTrigger>
                <TabsTrigger value="bridge" className="gap-2" data-testid="tab-bridge">
                  <Network className="h-4 w-4" />
                  <span className="hidden sm:inline">Bridge</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="swap" className="mt-6">
                <TokenSwap />
              </TabsContent>

              <TabsContent value="arbitrage" className="mt-6">
                <FlashLoanArbitrage />
              </TabsContent>

              <TabsContent value="liquidity" className="mt-6">
                <LiquidityDashboard />
              </TabsContent>

              <TabsContent value="staking" className="mt-6">
                <StakingModule />
              </TabsContent>

              <TabsContent value="rewards" className="mt-6">
                <RewardsSection />
              </TabsContent>

              <TabsContent value="governance" className="mt-6">
                <GovernanceInterface />
              </TabsContent>

              <TabsContent value="bridge" className="mt-6">
                <BridgeUI />
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-4 xl:col-span-3">
            <WalletPanel
              isConnected={wallet?.isConnected || false}
              address={wallet?.address || ""}
              balance={wallet?.balance || "0.00"}
              network={network}
              gaslessEnabled={gaslessEnabled}
              onConnect={handleConnectWallet}
              onDisconnect={handleDisconnectWallet}
              onNetworkChange={setNetwork}
              onGaslessToggle={setGaslessEnabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
