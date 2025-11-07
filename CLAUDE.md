# Linear Shortcut Nudger - AI Assistant Guide

This is a browser extension that helps users learn Linear keyboard shortcuts through contextual nudging and adaptive learning.

## Project Overview

**Type:** Browser Extension (Chrome/Firefox)  
**Framework:** WXT (Web Extension Framework)  
**UI:** React 19 + TypeScript  
**Styling:** Tailwind CSS v4  
**Build Tool:** Vite (via WXT)  
**Package Manager:** Bun 1.3.2  
**Code Quality:** Ultracite (Biome preset)

## Core Functionality

The extension tracks user interactions on Linear.app and displays educational toast notifications when users click buttons that have keyboard shortcut alternatives. It uses an adaptive learning system to optimize when and how often hints are shown.

### Key Features
- 60+ Linear keyboard shortcuts tracked across 9 categories
- Adaptive learning algorithm with observation phases
- Spaced repetition scheduling
- Per-shortcut learning state tracking
- Progressive learning modes (Always, Progressive, Minimal)
- Customizable hint frequency and duration
- Detailed statistics dashboard

## Project Structure

```
src/
├── entrypoints/
│   ├── content.tsx          # Main content script (runs on linear.app)
│   └── popup/               # Extension popup UI
│       ├── app.tsx          # Main popup component
│       └── main.tsx         # React entry point
│
├── lib/
│   ├── adaptive-learning.ts # Core learning algorithm
│   ├── detector.ts          # Mouse action detection
│   ├── keyboard-utils.ts    # Keyboard event parsing
│   ├── sequence-tracker.ts  # Sequential shortcut detection
│   ├── storage.ts           # Chrome Storage API wrapper
│   ├── shortcuts.ts         # Database of 60+ Linear shortcuts
│   ├── date-utils.ts        # Shared date/session utilities
│   └── types/learning.ts    # TypeScript types for learning system
│
├── components/
│   ├── toast-manager.tsx    # Toast lifecycle management
│   ├── ui/                  # Reusable UI components (Radix UI based)
│   ├── tabs/                # Popup tabs (Stats, Shortcuts, Settings)
│   ├── shortcuts/           # Shortcut browser components
│   └── settings/            # Settings panel components
│
└── hooks/
    └── use-confirmation.ts  # Reusable confirmation pattern hook
```

## Development Commands

```bash
# Development
npm run dev              # Start dev mode for Chrome
npm run dev:firefox      # Start dev mode for Firefox

# Build
npm run build            # Build for Chrome
npm run build:firefox    # Build for Firefox
npm run zip              # Create distribution package

# Code Quality
npm run compile          # TypeScript type checking
npm run check            # Lint with Ultracite
npm run fix              # Auto-fix linting issues
```

## Architecture Patterns

### Adaptive Learning System
Located in `src/lib/adaptive-learning.ts`, this module implements:
- **Lifecycle States:** unobserved → observing → ready → learning → mastered (or forgotten)
- **Complexity Scoring:** Shortcuts rated 1-3 based on key count
- **Mastery Thresholds:** Based on complexity (simple=3, moderate=5, complex=7 uses)
- **Priority Queue:** High-impact mode prioritizes frequently-used shortcuts
- **Throttling:** Session/daily/hourly limits to prevent fatigue

### Storage Layer
Uses Chrome Storage API wrapped in `src/lib/storage.ts`:
- Settings persistence
- Learning state tracking per shortcut
- Global learning configuration
- Watch patterns for reactive updates

### Component Patterns
- **Function components** with hooks (React 19)
- **Custom hooks** for reusable logic (e.g., `useConfirmation`)
- **Radix UI primitives** for accessible components
- **Inline styles** for toast components (to avoid CSP issues)

## Code Standards

This project follows **Ultracite** standards (Biome-based):

### Key Principles
- Explicit types for function parameters and return values
- Use `const` by default, `let` only when reassignment needed
- Async/await instead of promise chains
- Arrow functions for callbacks
- Semantic HTML and ARIA attributes for accessibility
- No `console.log` in production code (use `logger` utility)

### React Specific
- Function components over class components
- Hooks at top level only
- Correct dependency arrays in `useEffect`/`useMemo`/`useCallback`
- Use `key` prop for elements in iterables
- Semantic elements over divs with roles

### File Naming
- Components: PascalCase (e.g., `ToastManager.tsx`)
- Utilities: kebab-case (e.g., `date-utils.ts`)
- Hooks: kebab-case with `use-` prefix (e.g., `use-confirmation.ts`)

## Important Notes

### Working with the Codebase

1. **Always run type checks before committing:**
   ```bash
   npm run compile
   npm run check
   ```

2. **The learning algorithm is the core of this extension** - be very careful when modifying:
   - `src/lib/adaptive-learning.ts`
   - `src/lib/storage.ts`
   - `src/lib/types/learning.ts`

3. **Keyboard detection uses tinykeys library** - the legacy keyboard mapping code has been removed

4. **Toast components use inline styles** to avoid Content Security Policy issues in browser extensions

5. **The observation phase** is crucial for the learning algorithm:
   - Tracks first 30 user actions without showing hints
   - Gathers baseline usage data
   - Must complete before hints are shown

### Testing Changes

Since this is a browser extension, manual testing is required:

1. Build the extension: `npm run build`
2. Load unpacked extension from `.output/chrome-mv3/` in Chrome
3. Navigate to linear.app
4. Test the functionality you changed
5. Check browser console for errors

### Common Pitfalls

- **Don't modify `wxt.config.ts`** unless necessary - it's configured for the extension
- **Chrome Storage API is async** - always await storage operations
- **Content scripts can't access all browser APIs** - check what's available
- **CSS in content scripts** may conflict with Linear's styles - use specific selectors

## Extension Architecture

### Content Script (`content.tsx`)
Runs on linear.app pages and handles:
- Mouse click detection on Linear UI elements
- Keyboard shortcut detection (both combos and sequences)
- Learning state management
- Toast notification display
- Periodic tasks (checking for forgotten shortcuts, daily resets)

### Popup (`popup/app.tsx`)
Browser extension popup with three tabs:
- **Progress:** Overall learning statistics
- **Shortcuts:** Searchable list of all shortcuts with per-shortcut controls
- **Settings:** Learning presets, frequency controls, observation phase management

### Background
No persistent background script - all logic runs in content script or popup

## Helpful Resources

- **WXT Documentation:** https://wxt.dev
- **Radix UI:** https://www.radix-ui.com
- **Tailwind CSS:** https://tailwindcss.com
- **Chrome Extensions API:** https://developer.chrome.com/docs/extensions

## Getting Help

When working on this project:
1. Check existing code patterns in the codebase
2. Review this guide for architecture decisions
3. Run linting and type checks frequently
4. Test in an actual browser environment
