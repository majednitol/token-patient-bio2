# DeFi Dashboard - Blockchain Healthcare

## Overview

This is a comprehensive DeFi (Decentralized Finance) dashboard application for a blockchain healthcare project. The application provides a full-featured interface for managing cryptocurrency operations including token swaps, liquidity provision, staking, governance voting, and cross-chain bridging. Built with a modern React frontend and Express backend, it offers a data-rich, utility-focused interface inspired by leading DeFi platforms like Uniswap V3 and Aave.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool and development server.

**UI Component System**: Shadcn/ui component library (New York style variant) built on Radix UI primitives. The design system emphasizes utility-focused financial interfaces with clear data hierarchy and efficient information density.

**State Management**: TanStack Query (React Query) for server state management, providing automatic caching, background refetching, and optimistic updates. The application uses a centralized query client with custom configuration for financial data freshness.

**Routing**: Wouter for lightweight client-side routing (currently single-page dashboard).

**Styling**: Tailwind CSS with a custom design system following specific spacing scales (4, 6, 8, 16 units) and a comprehensive color palette for financial data visualization. The system supports both light and dark modes with CSS variables for theme switching.

**Typography**: Dual-font system using Inter for UI elements and JetBrains Mono for numerical/financial data, ensuring optimal readability for both interface text and data-heavy content.

**Key Design Principles**:
- 12-column grid layout with responsive breakpoints
- Sticky wallet panel sidebar (4 columns on desktop, full-width on mobile)
- Data-dense cards with consistent padding (p-6) and spacing (gap-6)
- Color-coded financial indicators (green for positive, red for negative/warnings)
- Monospace fonts for numerical precision and address display

### Backend Architecture

**Framework**: Express.js with TypeScript running in ESM mode.

**API Design**: RESTful API structure with endpoint groups for different feature domains (wallet, tokens, pools, staking, rewards, governance, bridge). The API follows conventional HTTP methods (GET, POST, PUT) for resource operations.

**Data Layer**: Drizzle ORM configured for PostgreSQL, providing type-safe database interactions with schema-first approach. The database configuration uses environment variable `DATABASE_URL` for connection management.

**Session Management**: Connect-pg-simple for PostgreSQL-backed session storage (indicated by dependency).

**Development vs Production**: Separate entry points (index-dev.ts and index-prod.ts) with Vite middleware integration for development and static file serving for production builds.

**Error Handling**: Custom middleware for request/response logging with timing information, JSON response capture for debugging, and centralized error handling.

### Data Storage Solutions

**Database**: PostgreSQL via Neon serverless driver (@neondatabase/serverless), enabling serverless-friendly database connections with connection pooling.

**ORM**: Drizzle ORM with schema validation using Zod, providing runtime type safety and automatic schema generation. Migration files are output to `./migrations` directory.

**Schema Design**:
- **Wallets**: Stores connected wallet state, balance, network selection, and gasless transaction preferences
- **Tokens**: ERC-20 token metadata with balance tracking and USD pricing
- **Liquidity Pools**: Pool pair information, TVL, volume, APR calculations, and user position tracking
- **Stake Positions**: Time-locked staking positions with reward accumulation
- **Rewards**: Claimable reward tracking across multiple tokens
- **Governance Proposals**: DAO voting system with timelock mechanisms
- **Bridge Transactions**: Cross-chain transfer tracking with multi-step status progression

**Data Precision**: Decimal types with 18-digit precision for token amounts (matching Ethereum's wei precision) and 2-8 decimal places for display values.

**Storage Interface**: Abstract storage interface (IStorage) enabling mock implementations for development and easy database swapping. Currently uses in-memory storage with UUID generation for rapid prototyping.

### Authentication and Authorization

**Wallet Connection**: The authentication model is based on Web3 wallet connection rather than traditional username/password. Users authenticate by connecting their cryptocurrency wallet (MetaMask, WalletConnect, etc.) with the `address` field serving as the unique identifier.

**Session Persistence**: Express sessions backed by PostgreSQL (connect-pg-simple) maintain wallet connection state across requests.

**Authorization Model**: No explicit role-based access control in the current implementation—authorization is implicitly tied to wallet ownership. Users can only interact with their own positions, stakes, and governance votes.

## External Dependencies

### Third-Party Services

**Database Provider**: Neon (serverless PostgreSQL) - Cloud-hosted database with connection pooling and serverless-optimized driver.

**Blockchain Integration Points** (Infrastructure ready, not yet implemented):
- Web3 wallet providers (MetaMask, WalletConnect)
- Ethereum/EVM-compatible RPC endpoints for transaction broadcasting
- DEX smart contracts for actual swap execution
- Liquidity pool smart contracts (likely Uniswap V2/V3 compatible)
- Staking contract interfaces
- Governance contract (timelock + voting)
- Cross-chain bridge contracts

### Key NPM Packages

**UI Framework**:
- @radix-ui/* family (20+ packages) - Accessible UI primitives
- recharts - Financial charting and data visualization
- cmdk - Command palette interface
- vaul - Drawer/bottom sheet component

**Data Management**:
- @tanstack/react-query - Server state management
- drizzle-orm + drizzle-zod - ORM with schema validation
- zod - Runtime type validation
- date-fns - Date manipulation for timestamps

**Development Tools**:
- Vite - Build tool and dev server
- TypeScript - Type safety across the stack
- Tailwind CSS - Utility-first styling
- @replit/vite-plugin-* - Replit-specific development enhancements

**Utility Libraries**:
- clsx + tailwind-merge - Conditional class name composition
- class-variance-authority - Component variant management
- nanoid - Unique ID generation for sessions/resources

### API Integrations (Planned)

The application architecture suggests integration points for:
- Token price oracles (for USD pricing)
- Gas price estimation services
- Cross-chain bridge APIs for transaction status
- Blockchain explorers for transaction verification
- Subgraphs or indexers for historical data