import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Wallet schema
export const wallets = pgTable("wallets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  address: text("address").notNull().unique(),
  balance: decimal("balance", { precision: 18, scale: 8 }).notNull().default("0"),
  isConnected: boolean("is_connected").notNull().default(false),
  network: text("network").notNull().default("ethereum"),
  gaslessEnabled: boolean("gasless_enabled").notNull().default(false),
});

// Token schema
export const tokens = pgTable("tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull(),
  name: text("name").notNull(),
  address: text("address").notNull().unique(),
  decimals: integer("decimals").notNull().default(18),
  logoUrl: text("logo_url"),
  balance: decimal("balance", { precision: 18, scale: 8 }).notNull().default("0"),
  priceUsd: decimal("price_usd", { precision: 18, scale: 8 }).notNull().default("0"),
});

// Liquidity Pool schema
export const liquidityPools = pgTable("liquidity_pools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token0Symbol: text("token0_symbol").notNull(),
  token1Symbol: text("token1_symbol").notNull(),
  token0Address: text("token0_address").notNull(),
  token1Address: text("token1_address").notNull(),
  tvl: decimal("tvl", { precision: 18, scale: 2 }).notNull().default("0"),
  volume24h: decimal("volume_24h", { precision: 18, scale: 2 }).notNull().default("0"),
  apr: decimal("apr", { precision: 5, scale: 2 }).notNull().default("0"),
  userLiquidity: decimal("user_liquidity", { precision: 18, scale: 8 }).notNull().default("0"),
  userShare: decimal("user_share", { precision: 5, scale: 2 }).notNull().default("0"),
  feesEarned: decimal("fees_earned", { precision: 18, scale: 8 }).notNull().default("0"),
});

// Stake Position schema
export const stakePositions = pgTable("stake_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  startDate: timestamp("start_date").notNull().defaultNow(),
  unlockTime: timestamp("unlock_time").notNull(),
  rewards: decimal("rewards", { precision: 18, scale: 8 }).notNull().default("0"),
  apr: decimal("apr", { precision: 5, scale: 2 }).notNull(),
  status: text("status").notNull().default("active"),
});

// Reward schema
export const rewards = pgTable("rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tokenSymbol: text("token_symbol").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  claimable: boolean("claimable").notNull().default(true),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  claimed: boolean("claimed").notNull().default(false),
});

// Governance Proposal schema
export const governanceProposals = pgTable("governance_proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("active"),
  votesFor: decimal("votes_for", { precision: 18, scale: 8 }).notNull().default("0"),
  votesAgainst: decimal("votes_against", { precision: 18, scale: 8 }).notNull().default("0"),
  votesAbstain: decimal("votes_abstain", { precision: 18, scale: 8 }).notNull().default("0"),
  timelockEnd: timestamp("timelock_end").notNull(),
  userVotingPower: decimal("user_voting_power", { precision: 18, scale: 8 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Bridge Transaction schema
export const bridgeTransactions = pgTable("bridge_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromChain: text("from_chain").notNull(),
  toChain: text("to_chain").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  fee: decimal("fee", { precision: 18, scale: 8 }).notNull(),
  status: text("status").notNull().default("pending"),
  currentStep: integer("current_step").notNull().default(0),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Flash Loan Arbitrage schema
export const flashLoanArbitrages = pgTable("flash_loan_arbitrages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  loanAmount: decimal("loan_amount", { precision: 18, scale: 8 }).notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  pool1: text("pool1").notNull(),
  pool2: text("pool2").notNull(),
  pricePool1: decimal("price_pool1", { precision: 18, scale: 8 }).notNull(),
  pricePool2: decimal("price_pool2", { precision: 18, scale: 8 }).notNull(),
  priceDifference: decimal("price_difference", { precision: 5, scale: 2 }).notNull(),
  estimatedProfit: decimal("estimated_profit", { precision: 18, scale: 8 }).notNull(),
  flashLoanFee: decimal("flash_loan_fee", { precision: 18, scale: 8 }).notNull(),
  netProfit: decimal("net_profit", { precision: 18, scale: 8 }).notNull(),
  status: text("status").notNull().default("completed"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Insert schemas
export const insertWalletSchema = createInsertSchema(wallets).omit({ id: true });
export const insertTokenSchema = createInsertSchema(tokens).omit({ id: true });
export const insertLiquidityPoolSchema = createInsertSchema(liquidityPools).omit({ id: true });
export const insertStakePositionSchema = createInsertSchema(stakePositions).omit({ id: true });
export const insertRewardSchema = createInsertSchema(rewards).omit({ id: true });
export const insertGovernanceProposalSchema = createInsertSchema(governanceProposals).omit({ id: true });
export const insertBridgeTransactionSchema = createInsertSchema(bridgeTransactions).omit({ id: true });
export const insertFlashLoanArbitrageSchema = createInsertSchema(flashLoanArbitrages).omit({ id: true });

// Types
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof wallets.$inferSelect;

export type InsertToken = z.infer<typeof insertTokenSchema>;
export type Token = typeof tokens.$inferSelect;

export type InsertLiquidityPool = z.infer<typeof insertLiquidityPoolSchema>;
export type LiquidityPool = typeof liquidityPools.$inferSelect;

export type InsertStakePosition = z.infer<typeof insertStakePositionSchema>;
export type StakePosition = typeof stakePositions.$inferSelect;

export type InsertReward = z.infer<typeof insertRewardSchema>;
export type Reward = typeof rewards.$inferSelect;

export type InsertGovernanceProposal = z.infer<typeof insertGovernanceProposalSchema>;
export type GovernanceProposal = typeof governanceProposals.$inferSelect;

export type InsertBridgeTransaction = z.infer<typeof insertBridgeTransactionSchema>;
export type BridgeTransaction = typeof bridgeTransactions.$inferSelect;

export type InsertFlashLoanArbitrage = z.infer<typeof insertFlashLoanArbitrageSchema>;
export type FlashLoanArbitrage = typeof flashLoanArbitrages.$inferSelect;

// Additional types for frontend
export type SwapQuote = {
  fromToken: string;
  toToken: string;
  fromAmount: string;
  toAmount: string;
  priceImpact: number;
  minimumReceived: string;
  fee: string;
};

export type PoolStats = {
  poolId: string;
  tvl: string;
  volume24h: string;
  apr: string;
  userShare: string;
  feesEarned: string;
};

export type StakingCalculation = {
  amount: string;
  duration: number;
  estimatedRewards: string;
  apr: string;
};

export type RewardsSummary = {
  totalClaimable: string;
  breakdown: Array<{
    token: string;
    amount: string;
    percentage: number;
  }>;
};

export type VoteChoice = "for" | "against" | "abstain";
