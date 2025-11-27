import {
  type Wallet,
  type InsertWallet,
  type Token,
  type InsertToken,
  type LiquidityPool,
  type InsertLiquidityPool,
  type StakePosition,
  type InsertStakePosition,
  type Reward,
  type InsertReward,
  type GovernanceProposal,
  type InsertGovernanceProposal,
  type BridgeTransaction,
  type InsertBridgeTransaction,
  type FlashLoanArbitrage,
  type InsertFlashLoanArbitrage,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Wallet
  getWallet(): Promise<Wallet | undefined>;
  connectWallet(wallet: InsertWallet): Promise<Wallet>;
  
  // Tokens
  getTokens(): Promise<Token[]>;
  getToken(symbol: string): Promise<Token | undefined>;
  
  // Liquidity Pools
  getPools(): Promise<LiquidityPool[]>;
  getPool(id: string): Promise<LiquidityPool | undefined>;
  addLiquidity(poolId: string, amount0: string, amount1: string): Promise<LiquidityPool>;
  removeLiquidity(poolId: string, percentage: number): Promise<LiquidityPool>;
  
  // Staking
  getStakePositions(): Promise<StakePosition[]>;
  stake(position: InsertStakePosition): Promise<StakePosition>;
  unstake(positionId: string): Promise<StakePosition>;
  claimStakeRewards(positionId: string): Promise<Reward>;
  
  // Rewards
  getRewards(): Promise<Reward[]>;
  getClaimableRewards(): Promise<Reward[]>;
  claimReward(rewardId: string): Promise<Reward>;
  claimAllRewards(): Promise<Reward[]>;
  
  // Governance
  getProposals(): Promise<GovernanceProposal[]>;
  getProposal(id: string): Promise<GovernanceProposal | undefined>;
  vote(proposalId: string, choice: "for" | "against" | "abstain", votingPower: string): Promise<GovernanceProposal>;
  
  // Bridge
  getBridgeTransactions(): Promise<BridgeTransaction[]>;
  getBridgeTransaction(id: string): Promise<BridgeTransaction | undefined>;
  initiateBridge(transaction: InsertBridgeTransaction): Promise<BridgeTransaction>;

  // Flash Loan Arbitrage
  getArbitrageHistory(): Promise<FlashLoanArbitrage[]>;
  executeArbitrage(token: string, loanAmount: string): Promise<FlashLoanArbitrage>;
}

export class MemStorage implements IStorage {
  private wallet: Wallet | undefined;
  private tokens: Map<string, Token>;
  private pools: Map<string, LiquidityPool>;
  private stakePositions: Map<string, StakePosition>;
  private rewards: Map<string, Reward>;
  private proposals: Map<string, GovernanceProposal>;
  private bridgeTransactions: Map<string, BridgeTransaction>;
  private arbitrages: Map<string, FlashLoanArbitrage>;

  constructor() {
    this.tokens = new Map();
    this.pools = new Map();
    this.stakePositions = new Map();
    this.rewards = new Map();
    this.proposals = new Map();
    this.bridgeTransactions = new Map();
    this.arbitrages = new Map();
    
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize tokens
    const mockTokens: InsertToken[] = [
      {
        symbol: "ETH",
        name: "Ethereum",
        address: "0x0000000000000000000000000000000000000000",
        decimals: 18,
        logoUrl: null,
        balance: "1.5432",
        priceUsd: "1850.00",
      },
      {
        symbol: "USDC",
        name: "USD Coin",
        address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
        decimals: 6,
        balance: "1250.00",
        priceUsd: "1.00",
      },
      {
        symbol: "DAI",
        name: "Dai",
        address: "0x6b175474e89094c44da98b954eedeac495271d0f",
        decimals: 18,
        balance: "890.50",
        priceUsd: "1.00",
      },
      {
        symbol: "WBTC",
        name: "Wrapped Bitcoin",
        address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
        decimals: 8,
        balance: "0.0234",
        priceUsd: "45000.00",
      },
    ];

    mockTokens.forEach((token) => {
      const id = randomUUID();
      this.tokens.set(token.symbol, { ...token, id });
    });

    // Initialize pools
    const mockPools: InsertLiquidityPool[] = [
      {
        token0Symbol: "ETH",
        token1Symbol: "USDC",
        token0Address: "0x0000000000000000000000000000000000000000",
        token1Address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
        tvl: "125450000",
        volume24h: "45230000",
        apr: "23.5",
        userLiquidity: "5420",
        userShare: "0.0043",
        feesEarned: "126.50",
      },
      {
        token0Symbol: "WBTC",
        token1Symbol: "ETH",
        token0Address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
        token1Address: "0x0000000000000000000000000000000000000000",
        tvl: "89320000",
        volume24h: "32100000",
        apr: "18.2",
        userLiquidity: "0",
        userShare: "0",
        feesEarned: "0",
      },
    ];

    mockPools.forEach((pool) => {
      const id = randomUUID();
      this.pools.set(id, { ...pool, id });
    });

    // Initialize stake positions
    const mockPositions: InsertStakePosition[] = [
      {
        amount: "1000",
        tokenSymbol: "ETH",
        startDate: new Date("2024-01-15"),
        unlockTime: new Date("2024-07-15"),
        rewards: "45.50",
        apr: "15.2",
        status: "active",
      },
      {
        amount: "5000",
        tokenSymbol: "USDC",
        startDate: new Date("2024-02-01"),
        unlockTime: new Date("2024-08-01"),
        rewards: "125.00",
        apr: "12.5",
        status: "active",
      },
    ];

    mockPositions.forEach((position) => {
      const id = randomUUID();
      this.stakePositions.set(id, { ...position, id });
    });

    // Initialize rewards
    const mockRewards: InsertReward[] = [
      {
        tokenSymbol: "ETH",
        amount: "0.245",
        claimable: true,
        timestamp: new Date("2024-11-20"),
        claimed: false,
      },
      {
        tokenSymbol: "USDC",
        amount: "125.50",
        claimable: true,
        timestamp: new Date("2024-11-21"),
        claimed: false,
      },
      {
        tokenSymbol: "DAI",
        amount: "89.25",
        claimable: true,
        timestamp: new Date("2024-11-22"),
        claimed: false,
      },
      {
        tokenSymbol: "ETH",
        amount: "0.120",
        claimable: false,
        timestamp: new Date("2024-11-15"),
        claimed: true,
      },
    ];

    mockRewards.forEach((reward) => {
      const id = randomUUID();
      this.rewards.set(id, { ...reward, id });
    });

    // Initialize proposals
    const mockProposals: InsertGovernanceProposal[] = [
      {
        title: "Increase Staking Rewards by 5%",
        description:
          "Proposal to increase staking rewards from 15% to 20% APR to attract more liquidity to the protocol. This change will be funded from the treasury reserve and will last for 90 days.",
        status: "active",
        votesFor: "1250000",
        votesAgainst: "450000",
        votesAbstain: "100000",
        timelockEnd: new Date("2024-12-05T00:00:00Z"),
        userVotingPower: "5000",
        createdAt: new Date("2024-11-20"),
      },
      {
        title: "Add New Token Pair to DEX",
        description:
          "Proposal to add WBTC/DAI trading pair to the decentralized exchange with 0.3% swap fee.",
        status: "active",
        votesFor: "890000",
        votesAgainst: "320000",
        votesAbstain: "50000",
        timelockEnd: new Date("2024-12-10T00:00:00Z"),
        userVotingPower: "5000",
        createdAt: new Date("2024-11-22"),
      },
      {
        title: "Protocol Fee Adjustment",
        description:
          "Reduce protocol fees from 0.05% to 0.03% to improve competitiveness.",
        status: "passed",
        votesFor: "2100000",
        votesAgainst: "150000",
        votesAbstain: "80000",
        timelockEnd: new Date("2024-11-15T00:00:00Z"),
        userVotingPower: "5000",
        createdAt: new Date("2024-11-01"),
      },
    ];

    mockProposals.forEach((proposal) => {
      const id = randomUUID();
      this.proposals.set(id, { ...proposal, id });
    });

    // Initialize bridge transactions
    const mockTransactions: InsertBridgeTransaction[] = [
      {
        fromChain: "ethereum",
        toChain: "polygon",
        tokenSymbol: "USDC",
        amount: "1000",
        fee: "5.50",
        status: "completed",
        currentStep: 5,
        timestamp: new Date("2024-11-20T10:30:00Z"),
      },
      {
        fromChain: "polygon",
        toChain: "bsc",
        tokenSymbol: "ETH",
        amount: "0.5",
        fee: "2.20",
        status: "processing",
        currentStep: 3,
        timestamp: new Date("2024-11-22T14:15:00Z"),
      },
    ];

    mockTransactions.forEach((tx) => {
      const id = randomUUID();
      this.bridgeTransactions.set(id, { ...tx, id });
    });
  }

  // Wallet methods
  async getWallet(): Promise<Wallet | undefined> {
    return this.wallet;
  }

  async connectWallet(insertWallet: InsertWallet): Promise<Wallet> {
    const id = randomUUID();
    this.wallet = { ...insertWallet, id };
    return this.wallet;
  }

  // Token methods
  async getTokens(): Promise<Token[]> {
    return Array.from(this.tokens.values());
  }

  async getToken(symbol: string): Promise<Token | undefined> {
    return this.tokens.get(symbol);
  }

  // Pool methods
  async getPools(): Promise<LiquidityPool[]> {
    return Array.from(this.pools.values());
  }

  async getPool(id: string): Promise<LiquidityPool | undefined> {
    return this.pools.get(id);
  }

  async addLiquidity(poolId: string, amount0: string, amount1: string): Promise<LiquidityPool> {
    const pool = this.pools.get(poolId);
    if (!pool) throw new Error("Pool not found");

    const liquidityAdded = parseFloat(amount0) + parseFloat(amount1);
    const updatedPool = {
      ...pool,
      userLiquidity: (parseFloat(pool.userLiquidity) + liquidityAdded).toString(),
      userShare: ((parseFloat(pool.userShare) + 0.001) % 100).toString(),
      tvl: (parseFloat(pool.tvl) + liquidityAdded).toString(),
    };

    this.pools.set(poolId, updatedPool);
    return updatedPool;
  }

  async removeLiquidity(poolId: string, percentage: number): Promise<LiquidityPool> {
    const pool = this.pools.get(poolId);
    if (!pool) throw new Error("Pool not found");

    const liquidityRemoved = (parseFloat(pool.userLiquidity) * percentage) / 100;
    const updatedPool = {
      ...pool,
      userLiquidity: (parseFloat(pool.userLiquidity) - liquidityRemoved).toString(),
      userShare: (parseFloat(pool.userShare) * (1 - percentage / 100)).toString(),
      tvl: (parseFloat(pool.tvl) - liquidityRemoved).toString(),
    };

    this.pools.set(poolId, updatedPool);
    return updatedPool;
  }

  // Staking methods
  async getStakePositions(): Promise<StakePosition[]> {
    return Array.from(this.stakePositions.values());
  }

  async stake(insertPosition: InsertStakePosition): Promise<StakePosition> {
    const id = randomUUID();
    const position: StakePosition = { ...insertPosition, id };
    this.stakePositions.set(id, position);
    return position;
  }

  async unstake(positionId: string): Promise<StakePosition> {
    const position = this.stakePositions.get(positionId);
    if (!position) throw new Error("Stake position not found");

    const updatedPosition = { ...position, status: "unstaked" };
    this.stakePositions.set(positionId, updatedPosition);
    return updatedPosition;
  }

  async claimStakeRewards(positionId: string): Promise<Reward> {
    const position = this.stakePositions.get(positionId);
    if (!position) throw new Error("Stake position not found");

    const reward: Reward = {
      id: randomUUID(),
      tokenSymbol: position.tokenSymbol,
      amount: position.rewards,
      claimable: false,
      timestamp: new Date(),
      claimed: true,
    };

    this.rewards.set(reward.id, reward);

    const updatedPosition = { ...position, rewards: "0" };
    this.stakePositions.set(positionId, updatedPosition);

    return reward;
  }

  // Rewards methods
  async getRewards(): Promise<Reward[]> {
    return Array.from(this.rewards.values());
  }

  async getClaimableRewards(): Promise<Reward[]> {
    return Array.from(this.rewards.values()).filter((r) => r.claimable && !r.claimed);
  }

  async claimReward(rewardId: string): Promise<Reward> {
    const reward = this.rewards.get(rewardId);
    if (!reward) throw new Error("Reward not found");

    const updatedReward = { ...reward, claimed: true, claimable: false };
    this.rewards.set(rewardId, updatedReward);
    return updatedReward;
  }

  async claimAllRewards(): Promise<Reward[]> {
    const claimable = Array.from(this.rewards.values()).filter(
      (r) => r.claimable && !r.claimed
    );

    const claimed = claimable.map((reward) => {
      const updated = { ...reward, claimed: true, claimable: false };
      this.rewards.set(reward.id, updated);
      return updated;
    });

    return claimed;
  }

  // Governance methods
  async getProposals(): Promise<GovernanceProposal[]> {
    return Array.from(this.proposals.values());
  }

  async getProposal(id: string): Promise<GovernanceProposal | undefined> {
    return this.proposals.get(id);
  }

  async vote(
    proposalId: string,
    choice: "for" | "against" | "abstain",
    votingPower: string
  ): Promise<GovernanceProposal> {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) throw new Error("Proposal not found");

    const power = parseFloat(votingPower);
    const updatedProposal = { ...proposal };

    if (choice === "for") {
      updatedProposal.votesFor = (parseFloat(proposal.votesFor) + power).toString();
    } else if (choice === "against") {
      updatedProposal.votesAgainst = (parseFloat(proposal.votesAgainst) + power).toString();
    } else {
      updatedProposal.votesAbstain = (parseFloat(proposal.votesAbstain) + power).toString();
    }

    this.proposals.set(proposalId, updatedProposal);
    return updatedProposal;
  }

  // Bridge methods
  async getBridgeTransactions(): Promise<BridgeTransaction[]> {
    return Array.from(this.bridgeTransactions.values());
  }

  async getBridgeTransaction(id: string): Promise<BridgeTransaction | undefined> {
    return this.bridgeTransactions.get(id);
  }

  async initiateBridge(insertTransaction: InsertBridgeTransaction): Promise<BridgeTransaction> {
    const id = randomUUID();
    const transaction: BridgeTransaction = { ...insertTransaction, id };
    this.bridgeTransactions.set(id, transaction);
    return transaction;
  }
}

export const storage = new MemStorage();
