import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Vote, Clock, CheckCircle2, XCircle, MinusCircle } from "lucide-react";

interface Proposal {
  id: string;
  title: string;
  description: string;
  status: "active" | "passed" | "rejected" | "pending";
  votesFor: string;
  votesAgainst: string;
  votesAbstain: string;
  timelockEnd: string;
  userVotingPower: string;
  createdAt: string;
}

interface GovernanceInterfaceProps {
  proposals?: Proposal[];
  onVote?: (proposalId: string, choice: "for" | "against" | "abstain") => void;
}

export function GovernanceInterface({ onVote }: GovernanceInterfaceProps) {
  const { toast } = useToast();
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [showVoteDialog, setShowVoteDialog] = useState(false);

  const { data: proposalsData = [] } = useQuery<Proposal[]>({
    queryKey: ["/api/governance/proposals"],
    select: (data: any) => data.map((p: any) => ({
      ...p,
      createdAt: new Date(p.createdAt).toISOString().split('T')[0],
      timelockEnd: new Date(p.timelockEnd).toISOString(),
    })),
  });

  const proposals = proposalsData.length > 0 ? proposalsData : [
    {
      id: "1",
      title: "Increase Staking Rewards by 5%",
      description:
        "Proposal to increase staking rewards from 15% to 20% APR to attract more liquidity to the protocol. This change will be funded from the treasury reserve and will last for 90 days.",
      status: "active",
      votesFor: "1250000",
      votesAgainst: "450000",
      votesAbstain: "100000",
      timelockEnd: "2024-12-05T00:00:00Z",
      userVotingPower: "5000",
      createdAt: "2024-11-20",
    },
    {
      id: "2",
      title: "Add New Token Pair to DEX",
      description:
        "Proposal to add WBTC/DAI trading pair to the decentralized exchange with 0.3% swap fee.",
      status: "active",
      votesFor: "890000",
      votesAgainst: "320000",
      votesAbstain: "50000",
      timelockEnd: "2024-12-10T00:00:00Z",
      userVotingPower: "5000",
      createdAt: "2024-11-22",
    },
    {
      id: "3",
      title: "Protocol Fee Adjustment",
      description:
        "Reduce protocol fees from 0.05% to 0.03% to improve competitiveness.",
      status: "passed",
      votesFor: "2100000",
      votesAgainst: "150000",
      votesAbstain: "80000",
      timelockEnd: "2024-11-15T00:00:00Z",
      userVotingPower: "5000",
      createdAt: "2024-11-01",
    },
  ];

  const voteMutation = useMutation({
    mutationFn: async ({ proposalId, choice }: { proposalId: string; choice: "for" | "against" | "abstain" }) => {
      return await apiRequest("POST", "/api/governance/vote", {
        proposalId,
        choice,
        votingPower: selectedProposal?.userVotingPower || "5000",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/governance/proposals"] });
      toast({
        title: "Vote Cast",
        description: "Your vote has been successfully recorded.",
      });
      setShowVoteDialog(false);
      setSelectedProposal(null);
    },
    onError: () => {
      toast({
        title: "Vote Failed",
        description: "Failed to cast vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleProposalClick = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    if (proposal.status === "active") {
      setShowVoteDialog(true);
    }
  };

  const handleVote = (choice: "for" | "against" | "abstain") => {
    if (selectedProposal) {
      voteMutation.mutate({ proposalId: selectedProposal.id, choice });
      onVote?.(selectedProposal.id, choice);
    }
  };

  const calculateVotePercentages = (proposal: Proposal) => {
    const total =
      parseFloat(proposal.votesFor) +
      parseFloat(proposal.votesAgainst) +
      parseFloat(proposal.votesAbstain);
    if (total === 0) return { for: 0, against: 0, abstain: 0 };
    return {
      for: (parseFloat(proposal.votesFor) / total) * 100,
      against: (parseFloat(proposal.votesAgainst) / total) * 100,
      abstain: (parseFloat(proposal.votesAbstain) / total) * 100,
    };
  };

  const getTimeRemaining = (timelockEnd: string) => {
    const end = new Date(timelockEnd);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) return "Ended";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h remaining`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-primary/10 text-primary border-primary/20";
      case "passed":
        return "bg-success/10 text-success border-success/20";
      case "rejected":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <>
      <div className="space-y-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Vote className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">Governance Proposals</h3>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Your Voting Power</p>
              <p className="text-lg font-mono font-semibold" data-testid="text-voting-power">
                {proposals[0]?.userVotingPower || "0"}
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {proposals.map((proposal) => {
            const percentages = calculateVotePercentages(proposal);
            return (
              <Card
                key={proposal.id}
                className="p-6 space-y-4 cursor-pointer hover-elevate"
                onClick={() => handleProposalClick(proposal)}
                data-testid={`proposal-${proposal.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <h4 className="font-semibold">{proposal.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      Proposed on {new Date(proposal.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={getStatusColor(proposal.status)}
                  >
                    {proposal.status}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2">
                  {proposal.description}
                </p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Votes</span>
                    <span className="font-mono">
                      {(
                        parseFloat(proposal.votesFor) +
                        parseFloat(proposal.votesAgainst) +
                        parseFloat(proposal.votesAbstain)
                      ).toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-success">For {percentages.for.toFixed(1)}%</span>
                      <span className="font-mono text-success">
                        {parseFloat(proposal.votesFor).toLocaleString()}
                      </span>
                    </div>
                    <Progress value={percentages.for} className="h-2 bg-muted">
                      <div
                        className="h-full bg-success transition-all"
                        style={{ width: `${percentages.for}%` }}
                      />
                    </Progress>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-destructive">
                        Against {percentages.against.toFixed(1)}%
                      </span>
                      <span className="font-mono text-destructive">
                        {parseFloat(proposal.votesAgainst).toLocaleString()}
                      </span>
                    </div>
                    <Progress value={percentages.against} className="h-2 bg-muted">
                      <div
                        className="h-full bg-destructive transition-all"
                        style={{ width: `${percentages.against}%` }}
                      />
                    </Progress>
                  </div>
                </div>

                {proposal.status === "active" && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{getTimeRemaining(proposal.timelockEnd)}</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Dialog open={showVoteDialog} onOpenChange={setShowVoteDialog}>
        <DialogContent className="max-w-2xl" data-testid="dialog-vote">
          <DialogHeader>
            <DialogTitle>{selectedProposal?.title}</DialogTitle>
            <DialogDescription>
              Cast your vote on this proposal
            </DialogDescription>
          </DialogHeader>

          {selectedProposal && (
            <div className="space-y-6 py-4">
              <div>
                <h5 className="font-semibold mb-2">Description</h5>
                <p className="text-sm text-muted-foreground">
                  {selectedProposal.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground">For</p>
                  <p className="font-mono font-semibold text-success">
                    {parseFloat(selectedProposal.votesFor).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Against</p>
                  <p className="font-mono font-semibold text-destructive">
                    {parseFloat(selectedProposal.votesAgainst).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground">Abstain</p>
                  <p className="font-mono font-semibold">
                    {parseFloat(selectedProposal.votesAbstain).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Your Voting Power</span>
                  <span className="font-mono font-semibold">
                    {selectedProposal.userVotingPower}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Time Remaining</span>
                  <span className="font-mono">
                    {getTimeRemaining(selectedProposal.timelockEnd)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleVote("against")}
              data-testid="button-vote-against"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Vote Against
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleVote("abstain")}
              data-testid="button-vote-abstain"
            >
              <MinusCircle className="h-4 w-4 mr-2" />
              Abstain
            </Button>
            <Button
              className="flex-1"
              onClick={() => handleVote("for")}
              data-testid="button-vote-for"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Vote For
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
