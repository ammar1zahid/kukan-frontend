# Kukan Kids — AI Cognitive Learning Platform (Frontend)

A modern, mobile-first React (Next.js) frontend for the Kukan Kids AI Cognitive Learning Platform for Children.

## Features

### Child Portal (`/child`)
- **Today's Tasks** — Interactive task cards (drag & drop, timed, tap-select)
- **Reward Vault** — Browse, unlock, and request rewards
- **Avatar / Profile** — Choose avatar, view level, badges, and XP
- **XP Animations** — Level-up celebrations and XP gain toasts

### Parent Dashboard (`/parent`)
- **Dashboard** — XP timeline, skill radar, completion rate, quick metrics
- **Analytics** — Detailed charts, time vs productivity, task history
- **Rewards** — Approve/deny reward requests, view catalog
- **Controls** — Screen time limits, content filters, child management

### Admin Panel (`/admin`)
- **Content Manager** — Preview tasks and rewards, filter/search

## Tech Stack

- **Next.js 15** (App Router)
- **React 19** with TypeScript
- **Tailwind CSS v4** (custom Kukan Kids design tokens)
- **axios** for API calls (mock layer in development)
- **Chart.js** + react-chartjs-2 for analytics charts
- **Framer Motion** for animations
- **react-icons** for icon system

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000
```

### Demo Logins

| Role   | Email / Name              | Password  |
|--------|---------------------------|-----------|
| Child  | Ayaan                     | demo123   |
| Parent | parent1@example.com       | demo123   |
| Admin  | admin@kukankids.com       | admin123  |

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Redirect based on auth
│   ├── layout.tsx            # Root layout + AuthProvider
│   ├── globals.css           # Tailwind + design tokens + animations
│   ├── login/page.tsx        # Mock auth login
│   ├── child/
│   │   ├── layout.tsx        # Child shell (header + bottom nav)
│   │   ├── page.tsx          # Today's Tasks
│   │   ├── rewards/page.tsx  # Reward Vault
│   │   └── avatar/page.tsx   # Profile & avatar picker
│   ├── parent/
│   │   ├── layout.tsx        # Parent shell (sidebar + mobile nav)
│   │   ├── page.tsx          # Dashboard overview
│   │   ├── analytics/page.tsx
│   │   ├── rewards/page.tsx
│   │   └── controls/page.tsx
│   └── admin/
│       ├── layout.tsx        # Admin header
│       └── page.tsx          # Content manager
├── components/
│   ├── TaskCard.tsx           # Interactive task card
│   ├── TaskList.tsx           # Task feed
│   ├── TaskSummary.tsx        # Stats grid
│   ├── RewardVault.tsx        # Reward grid with unlock/request
│   ├── XPAnimator.tsx         # XP bar + level-up celebration
│   ├── SkillRadar.tsx         # Radar chart (Chart.js)
│   ├── AnalyticsCharts.tsx    # XP timeline, donut, skill bars
│   ├── ParentControls.tsx     # Reward approval, time/content controls
│   ├── AdminTaskEditor.tsx    # Task/reward browser
│   ├── ChildNav.tsx           # Bottom nav for child
│   ├── ParentSidebar.tsx      # Desktop sidebar for parent
│   └── ParentMobileNav.tsx    # Mobile nav for parent
├── context/
│   └── AuthContext.tsx         # Mock auth state (localStorage)
├── services/
│   └── api.ts                  # axios-based mock API layer
├── data/
│   └── dummy_data.json         # Fixture data
└── types/
    └── index.ts                # TypeScript type definitions
```

## Mock API

The app uses an in-memory mock API (`src/services/api.ts`) that reads from `dummy_data.json` with simulated latency (~300ms). No backend server is needed.

### Switching to Real Backend

Set the environment variable to point to your backend:

```bash
# .env.local
NEXT_PUBLIC_API_BASE_URL=https://api.kukankids.com
```

When `NEXT_PUBLIC_API_BASE_URL` is set, the mock layer is bypassed and all calls go to the real API.

### Available API Functions

| Function              | Endpoint              | Method |
|-----------------------|-----------------------|--------|
| `getAssignedTasks`    | `/tasks/assign`       | GET    |
| `submitTaskResult`    | `/tasks/submit`       | POST   |
| `getChildXP`          | `/child/:id/xp`      | GET    |
| `getChildProfile`     | `/child/:id/profile`  | GET    |
| `getRewards`          | `/rewards`            | GET    |
| `getChildRewards`     | `/child/:id/rewards`  | GET    |
| `requestReward`       | `/rewards/request`    | POST   |
| `approveReward`       | `/rewards/approve`    | POST   |
| `getParentAnalytics`  | `/parent/:id/analytics` | GET  |
| `getTaskResults`      | `/child/:id/results`  | GET    |
| `getChildren`         | `/parent/:id/children`| GET    |
| `getAllTasks`          | `/admin/tasks`        | GET    |
| `getAllRewards`        | `/admin/rewards`      | GET    |

## Design Tokens (Tailwind)

```css
--color-kk-primary:        #FF6F91   /* Playful pink */
--color-kk-secondary:      #6EC6FF   /* Calm blue */
--color-kk-success:        #8EE3AF   /* Happy green */
--color-kk-creative:       #C8B6FF   /* Creative purple */
--color-kk-warning:        #FFD166   /* Attention yellow */
--color-kk-danger:         #FF6B6B   /* Alert red */
--color-kk-bg:             #F9FAFB   /* Page background */
--color-kk-surface:        #FFFFFF   /* Card surface */
--color-kk-text-primary:   #2E2E3A   /* Main text */
--color-kk-text-secondary: #6B7280   /* Secondary text */
```

## Accessibility

- WCAG AA contrast ratios
- Minimum 44px tap targets on all interactive elements
- Semantic HTML structure
- Focus-visible styles via Tailwind defaults

## License

Private — Kukan Kids
