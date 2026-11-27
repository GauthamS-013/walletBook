# WalletBook 💼

A modern, minimal personal finance tracker built with **Expo (SDK 58)**, **React Native**, and **Expo Router**.

## Features

- **Transaction Tracking (CRUD)**: Add, edit, and delete income and expense transactions with categories (`Food & Dining`, `Transport`, `Shopping`, `Bills & Utilities`, `Entertainment`, `Health`, `Salary`, `Freelance`, `Other`) and `₹` formatting.
- **Reward Core Loop**: Visual confetti celebration and haptic feedback (`expo-haptics`) every time you log a transaction.
- **Multi-Profile Support**: Switch between profiles (`Personal`, or create custom ones for `Family`, `Business`, etc.) with independent balances and transaction logs.
- **Transaction Log & Filters**: Search transactions, filter by type (`All`, `Income`, `Expenses`), date range (`Today`, `This Month`, `This Year`, `All Time`), and category dropdowns.
- **Charts & Insights**: Savings rate KPI, net cashflow, all-time income vs. expense bar, 6-month trend chart, and spending breakdown by category.
- **Monthly Wrapped & Year in Review**: Summary modal with net balance, savings rate, category breakdown, personalized financial tips, and full monthly transaction list.
- **First-Time Onboarding**: Persistent 4-slide walkthrough (`expo-secure-store`) with a skip option and branded **WalletBook** splash screen.

## Tech Stack

- [Expo](https://expo.dev/) (SDK 58) & React Native
- [Expo Router](https://docs.expo.dev/router/introduction/) (file-based navigation in `src/app/`)
- `@expo/vector-icons` (`Ionicons`)
- `expo-haptics` & `expo-secure-store`
- `react-native-reanimated`

## Getting Started

```bash
# Install dependencies
npm install

# Start the Expo development server
npx expo start

# Or start with an ngrok tunnel for Expo Go on a physical device
npx expo start --tunnel ngrok
```

### Typecheck

```bash
npx tsc --noEmit
```

## Project Structure

```text
src/
├── app/                  # Expo Router screens (Home, Log, Charts, Profiles)
├── components/
│   ├── charts/           # CategoryBars & MonthlyTrend visualizations
│   ├── finance/          # BalanceCard, TransactionItem, Add/Edit modal, RewardOverlay
│   ├── onboarding/       # 4-slide first-time onboarding overlay
│   ├── profiles/         # ProfileSwitcher & CreateProfileModal
│   └── wrapped/          # Monthly Wrapped & Year in Review modal
├── constants/theme.ts    # WalletBook color palette, typography & layout tokens
└── context/              # FinanceContext & OnboardingContext
```
