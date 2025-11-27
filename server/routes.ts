import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import {
  insertWalletSchema,
  insertStakePositionSchema,
  insertBridgeTransactionSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Wallet endpoints
  app.get("/api/wallet", async (_req, res) => {
    try {
      const wallet = await storage.getWallet();
      if (!wallet) {
        return res.json({
          isConnected: false,
          address: "",
          balance: "0.00",
          network: "ethereum",
          gaslessEnabled: false,
        });
      }
      res.json(wallet);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch wallet data" });
    }
  });

  app.post("/api/wallet/connect", async (req, res) => {
    try {
      const validated = insertWalletSchema.parse({
        address: req.body.address || "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
        balance: req.body.balance || "12450.50",
        isConnected: true,
        network: req.body.network || "ethereum",
        gaslessEnabled: req.body.gaslessEnabled || false,
      });
      const wallet = await storage.connectWallet(validated);
      res.json(wallet);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid wallet data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to connect wallet" });
    }
  });

  // Token endpoints
  app.get("/api/tokens", async (_req, res) => {
    try {
      const tokens = await storage.getTokens();
      res.json(tokens);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tokens" });
    }
  });

  app.get("/api/tokens/:symbol", async (req, res) => {
    try {
      const token = await storage.getToken(req.params.symbol);
      if (!token) {
        return res.status(404).json({ error: "Token not found" });
      }
      res.json(token);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch token" });
    }
  });

  // Swap endpoints
  app.post("/api/swap/quote", async (req, res) => {
    try {
      const schema = z.object({
        fromToken: z.string(),
        toToken: z.string(),
        fromAmount: z.string(),
      });
      const { fromToken, toToken, fromAmount } = schema.parse(req.body);
      
      const fromTokenData = await storage.getToken(fromToken);
      const toTokenData = await storage.getToken(toToken);
      
      if (!fromTokenData || !toTokenData) {
        return res.status(404).json({ error: "Token not found" });
      }

      const fromPrice = parseFloat(fromTokenData.priceUsd);
      const toPrice = parseFloat(toTokenData.priceUsd);
      const amount = parseFloat(fromAmount);
      
      const toAmount = (amount * fromPrice) / toPrice;
      const priceImpact = amount / 10000;
      const fee = (amount * 0.003).toFixed(6);

      res.json({
        fromToken,
        toToken,
        fromAmount,
        toAmount: toAmount.toFixed(6),
        priceImpact: priceImpact.toFixed(2),
        minimumReceived: (toAmount * 0.995).toFixed(6),
        fee,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid swap quote request", details: error.errors });
      }
      res.status(500).json({ error: "Failed to generate swap quote" });
    }
  });

  app.post("/api/swap/execute", async (req, res) => {
    try {
      const schema = z.object({
        fromToken: z.string(),
        toToken: z.string(),
        fromAmount: z.string(),
        toAmount: z.string(),
      });
      const { fromToken, toToken, fromAmount, toAmount } = schema.parse(req.body);
      
      res.json({
        success: true,
        txHash: "0x" + Math.random().toString(16).substring(2, 66),
        fromToken,
        toToken,
        fromAmount,
        toAmount,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid swap execution request", details: error.errors });
      }
      res.status(500).json({ error: "Failed to execute swap" });
    }
  });

  // Liquidity pool endpoints
  app.get("/api/pools", async (_req, res) => {
    try {
      const pools = await storage.getPools();
      res.json(pools);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pools" });
    }
  });

  app.get("/api/pools/:id", async (req, res) => {
    try {
      const pool = await storage.getPool(req.params.id);
      if (!pool) {
        return res.status(404).json({ error: "Pool not found" });
      }
      res.json(pool);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pool" });
    }
  });

  app.post("/api/pools/:id/add", async (req, res) => {
    try {
      const schema = z.object({
        amount0: z.string(),
        amount1: z.string(),
      });
      const { amount0, amount1 } = schema.parse(req.body);
      const pool = await storage.addLiquidity(req.params.id, amount0, amount1);
      res.json(pool);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid liquidity amounts", details: error.errors });
      }
      res.status(500).json({ error: "Failed to add liquidity" });
    }
  });

  app.post("/api/pools/:id/remove", async (req, res) => {
    try {
      const schema = z.object({
        percentage: z.number().min(0).max(100),
      });
      const { percentage } = schema.parse(req.body);
      const pool = await storage.removeLiquidity(req.params.id, percentage);
      res.json(pool);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid percentage", details: error.errors });
      }
      res.status(500).json({ error: "Failed to remove liquidity" });
    }
  });

  // Staking endpoints
  app.get("/api/staking/positions", async (_req, res) => {
    try {
      const positions = await storage.getStakePositions();
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stake positions" });
    }
  });

  app.post("/api/staking/stake", async (req, res) => {
    try {
      const schema = z.object({
        amount: z.string(),
        duration: z.number().positive(),
      });
      const { amount, duration } = schema.parse(req.body);
      const tokenSymbol = "ETH";
      
      const startDate = new Date();
      const unlockTime = new Date(startDate.getTime() + duration * 24 * 60 * 60 * 1000);
      const apr = "15.0";
      const estimatedRewards = (parseFloat(amount) * 0.15 * (duration / 365)).toFixed(2);

      const validated = insertStakePositionSchema.parse({
        amount,
        tokenSymbol,
        startDate,
        unlockTime,
        rewards: estimatedRewards,
        apr,
        status: "active",
      });

      const position = await storage.stake(validated);
      res.json(position);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid stake data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to stake tokens" });
    }
  });

  app.post("/api/staking/unstake/:id", async (req, res) => {
    try {
      const schema = z.object({
        id: z.string(),
      });
      schema.parse({ id: req.params.id });
      const position = await storage.unstake(req.params.id);
      res.json(position);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid position ID", details: error.errors });
      }
      res.status(500).json({ error: "Failed to unstake tokens" });
    }
  });

  app.post("/api/staking/claim/:id", async (req, res) => {
    try {
      const schema = z.object({
        id: z.string(),
      });
      schema.parse({ id: req.params.id });
      const reward = await storage.claimStakeRewards(req.params.id);
      res.json(reward);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid position ID", details: error.errors });
      }
      res.status(500).json({ error: "Failed to claim rewards" });
    }
  });

  // Rewards endpoints
  app.get("/api/rewards", async (_req, res) => {
    try {
      const rewards = await storage.getRewards();
      res.json(rewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rewards" });
    }
  });

  app.get("/api/rewards/claimable", async (_req, res) => {
    try {
      const rewards = await storage.getClaimableRewards();
      res.json(rewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch claimable rewards" });
    }
  });

  app.post("/api/rewards/claim/:id", async (req, res) => {
    try {
      const schema = z.object({
        id: z.string(),
      });
      schema.parse({ id: req.params.id });
      const reward = await storage.claimReward(req.params.id);
      res.json(reward);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid reward ID", details: error.errors });
      }
      res.status(500).json({ error: "Failed to claim reward" });
    }
  });

  app.post("/api/rewards/claim-all", async (_req, res) => {
    try {
      const rewards = await storage.claimAllRewards();
      res.json(rewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to claim all rewards" });
    }
  });

  // Governance endpoints
  app.get("/api/governance/proposals", async (_req, res) => {
    try {
      const proposals = await storage.getProposals();
      res.json(proposals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  app.get("/api/governance/proposals/:id", async (req, res) => {
    try {
      const proposal = await storage.getProposal(req.params.id);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      res.json(proposal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  app.post("/api/governance/vote", async (req, res) => {
    try {
      const schema = z.object({
        proposalId: z.string(),
        choice: z.enum(["for", "against", "abstain"]),
        votingPower: z.string().optional(),
      });
      const { proposalId, choice, votingPower } = schema.parse(req.body);
      const proposal = await storage.vote(proposalId, choice, votingPower || "5000");
      res.json(proposal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid vote data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to cast vote" });
    }
  });

  // Bridge endpoints
  app.get("/api/bridge/transactions", async (_req, res) => {
    try {
      const transactions = await storage.getBridgeTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bridge transactions" });
    }
  });

  app.get("/api/bridge/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getBridgeTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transaction" });
    }
  });

  app.post("/api/bridge/transfer", async (req, res) => {
    try {
      const schema = z.object({
        fromChain: z.string(),
        toChain: z.string(),
        token: z.string(),
        amount: z.string(),
      });
      const { fromChain, toChain, token, amount } = schema.parse(req.body);
      const fee = (parseFloat(amount) * 0.005).toFixed(2);

      const validated = insertBridgeTransactionSchema.parse({
        fromChain,
        toChain,
        tokenSymbol: token,
        amount,
        fee,
        status: "processing",
        currentStep: 1,
        timestamp: new Date(),
      });

      const transaction = await storage.initiateBridge(validated);
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bridge transfer data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to initiate bridge transfer" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
