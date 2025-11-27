# DeFi Dashboard Design Guidelines

## Design Approach
**Utility-Focused Financial Dashboard** - Drawing from Uniswap V3's clean swap interface and Aave's data-rich dashboard layouts. This is a data-dense application where clarity, hierarchy, and efficiency trump decorative elements.

## Typography System
**Primary Font**: Inter (UI text, labels, buttons)
**Monospace Font**: JetBrains Mono (numerical data, addresses, transaction hashes, APR percentages)

**Hierarchy**:
- Dashboard Headers: text-2xl font-semibold
- Section Titles: text-lg font-semibold
- Card Headers: text-base font-medium
- Body Text: text-sm
- Financial Data (balances, APR): text-lg font-mono font-semibold
- Small Labels/Captions: text-xs text-neutral-500

## Layout & Spacing System
**Tailwind Units**: Primary spacing scale of 4, 6, 8, and 16 units (p-4, gap-6, m-8, py-16)

**Grid Structure**:
- Main dashboard: 12-column grid (grid-cols-12)
- Wallet panel: Sticky top section, spans 12 columns on mobile, 4 columns on desktop (right sidebar)
- Main content area: 8 columns on desktop, full-width mobile
- Module cards: grid-cols-1 md:grid-cols-2 for paired features (swap/liquidity, stake/rewards)

**Card Spacing**:
- Outer card padding: p-6
- Inner sections: space-y-4
- Between cards: gap-6
- Page margins: px-4 md:px-8 py-6

## Color Implementation (User-Specified)
- **Primary Actions**: #1E40AF (swap buttons, confirm actions)
- **Positive Values**: #059669 (gains, APR, rewards)
- **Negative Values**: #DC2626 (losses, warnings, price impact >3%)
- **Background**: #F8FAFC (light mode), #0F172A (dark mode)
- **Accent**: #8B5CF6 (governance votes, special features)
- **Neutral Text**: #64748B (labels, secondary info)

## Component Library

### Wallet Panel (Sticky Sidebar)
- Connected status badge with green dot indicator
- Large balance display (text-3xl font-mono)
- Network selector dropdown with chain icons
- Gasless toggle switch
- "Disconnect" button (outline style)

### Token Swap Interface
- Dual token input cards stacked vertically with swap arrow button between
- Token selector buttons (logo + symbol + dropdown icon)
- Max balance button aligned right
- Settings gear icon (slippage tolerance modal trigger)
- Price impact warning bar (red if >3%, yellow if >1%)
- Large "Swap" button at bottom

### Liquidity Pool Dashboard
- Pool selection dropdown showing APR badges
- Two-column layout: Add Liquidity (left) | Remove Liquidity (right)
- Pool stats grid: TVL, 24h Volume, Your Share, Fees Earned (4 metric cards)
- Position table with columns: Pool Pair, Liquidity, Share %, APR, Actions

### Staking Module
- Three action tabs: Stake | Unstake | Claim
- Input field with token balance and max button
- Staking calculator showing projected rewards
- Active stakes table: Amount, Duration, Rewards, Unlock Time
- Earnings area chart (7/30/90 day toggle)

### Rewards Section
- Claimable total (large display at top)
- Pie chart: Rewards breakdown by token
- Line chart: Historical earnings (time-series)
- Claim buttons per token type
- Transaction history table (scrollable, max-height)

### Governance Interface
- Proposal cards in 2-column grid
- Each card: Title, Status badge, Timelock countdown, Vote counts (For/Against bars)
- Expanded view: Full description, voting power indicator, three vote buttons (For/Against/Abstain)

### Cross-Chain Bridge
- Source/destination chain selectors (side-by-side)
- Token amount input with fee estimation below
- Transfer button triggers status modal
- Status tracker: 5-step progress bar (Initiated → Locked → Validated → Minted → Complete)
- Recent transfers table with status badges

## Data Visualization
- **Charts**: Use Recharts or Chart.js with matching color palette
- **Tables**: Striped rows (even rows slightly darker), hover state, sortable headers
- **Progress Bars**: Rounded corners, animated fill for loading states
- **Status Badges**: Pill-shaped, color-coded (green=active, yellow=pending, red=failed)

## Interactive Elements
- **Buttons**: Primary (filled #1E40AF), Secondary (outline), Danger (filled #DC2626)
- **Inputs**: Border focus state (#1E40AF), error state (#DC2626)
- **Modals**: Centered overlay with backdrop blur, max-width-lg
- **Tooltips**: Small info icons trigger hover tooltips for complex metrics
- **Loading States**: Skeleton loaders for tables, spinner for buttons

## Dark Mode Toggle
- Switch component in top-right corner of wallet panel
- Smoothly transitions background, text, and card colors
- Dark mode: bg-slate-900 cards, white text, reduced opacity for secondary elements

## Responsive Behavior
- **Mobile**: Single column, stacked cards, collapsible sections
- **Tablet**: 2-column grid where appropriate
- **Desktop**: Full 12-column grid with sidebar

No hero section needed - this is a functional dashboard application. Focus on dense, scannable information hierarchy with quick access to all DeFi operations.