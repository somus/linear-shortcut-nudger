# Linear Shortcut Nudger

[![Chrome Web Store](https://img.shields.io/badge/Chrome-Install-blue?style=for-the-badge&logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/linear-shortcut-nudger/gejkcdnibhkekphahldbhiebjfddohhm) [![Firefox Add-ons](https://img.shields.io/badge/Firefox-Install-orange?style=for-the-badge&logo=firefox&logoColor=white)](https://addons.mozilla.org/en-GB/firefox/addon/linear-shortcut-nudger)

**Master Linear's keyboard shortcuts through intelligent, contextual nudges.**

Stop interrupting your workflow to memorize shortcuts. This browser extension learns alongside you, showing helpful hints only when you need them—right when you're about to click a button that has a keyboard alternative.

Built with adaptive learning algorithms that adjust to your pace, the extension tracks your progress across 60+ shortcuts and gradually reduces nudges as you build muscle memory.

---

## Why This Extension?

Linear is built for keyboard-first productivity, but learning 60+ shortcuts is overwhelming. This extension solves that by:

- **Learning by doing**: No studying required—just work naturally and learn shortcuts in context
- **Adaptive intelligence**: The extension observes your patterns and optimizes hint timing
- **Spaced repetition**: Uses proven learning science to reinforce shortcuts at optimal intervals
- **Progress tracking**: Visualize your mastery with detailed statistics and per-shortcut analytics
- **Non-intrusive**: Smart throttling prevents notification fatigue

---

## Features

- **Adaptive Learning**: Observes your workflow for 30 actions, then shows hints with intelligent timing based on complexity and usage patterns
- **60+ Shortcuts**: Comprehensive coverage across 9 categories (General, Navigation, Issues, Projects, List/Board, Inbox, Filters, Comments, Editor)
- **Progressive Mastery**: Tracks lifecycle states from observation → learning → mastered, with spaced repetition and smart throttling
- **Full Customization**: Three learning modes (Always, Progressive, Minimal), per-shortcut controls, adjustable hint duration
- **Statistics Dashboard**: Visual progress tracking with per-shortcut analytics and mastery metrics
- **Beautiful UI**: Clean, accessible interface with non-intrusive toast notifications

---

## Quick Start

```bash
# Install dependencies
bun install

# Start development server (opens Chrome with extension loaded)
bun run dev

# Visit linear.app and start clicking—the extension will learn with you!
```

The extension automatically opens your browser, loads on Linear, and hot-reloads when you edit code.

---

## Installation & Development

### Prerequisites

- **[Bun](https://bun.sh) 1.3.2+**: Fast JavaScript runtime and package manager
- **Browser**: Chrome, Edge, Arc, or Firefox

### Development Workflow

```bash
# Clone and install
git clone <repository-url>
cd linear-shortcut-nudger
bun install

# Development mode (Chrome - default)
bun run dev

# Development mode (Firefox)
bun run dev:firefox

# Type checking and linting
bun run compile     # TypeScript type checking
bun run check       # Lint with Ultracite (Biome)
bun run fix         # Auto-fix linting issues
```

**Hot Module Reloading**: The extension automatically reloads when you save changes. No manual refresh needed.

### Custom Browser Configuration (Optional)

By default, development uses Chrome. To use Arc, Edge, or a custom browser path:

```bash
cp web-ext.config.template.ts web-ext.config.ts
# Edit web-ext.config.ts to set your browser path
```

### Building for Production

```bash
# Build for Chrome/Edge
bun run build

# Build for Firefox
bun run build:firefox

# Create distribution package
bun run zip
```

Built extensions are output to:
- Chrome/Edge: `.output/chrome-mv3/`
- Firefox: `.output/firefox-mv3/`

### Manual Installation

#### Chrome/Edge/Arc

1. Navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `.output/chrome-mv3/` directory

#### Firefox

1. Navigate to `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select any file inside `.output/firefox-mv3/`

---

## Project Structure

```
src/
├── entrypoints/
│   ├── content.tsx          # Main content script (runs on linear.app)
│   └── popup/               # Extension popup UI
│       ├── app.tsx          # Main popup component with tabs
│       └── main.tsx         # React entry point
│
├── lib/
│   ├── adaptive-learning.ts # Core learning algorithm & lifecycle states
│   ├── detector.ts          # Mouse click detection system
│   ├── keyboard-utils.ts    # Keyboard event parsing (tinykeys-based)
│   ├── sequence-tracker.ts  # Sequential shortcut detection
│   ├── storage.ts           # Chrome Storage API wrapper
│   ├── shortcuts.ts         # Database of 60+ Linear shortcuts
│   ├── date-utils.ts        # Date/session utilities
│   └── types/learning.ts    # TypeScript types for learning system
│
├── components/
│   ├── toast-manager.tsx    # Toast lifecycle & display management
│   ├── ui/                  # Reusable UI components (Radix UI)
│   ├── tabs/                # Popup tabs (Stats, Shortcuts, Settings)
│   ├── shortcuts/           # Shortcut browser components
│   └── settings/            # Settings panel components
│
├── hooks/
│   └── use-confirmation.ts  # Reusable confirmation pattern
│
├── assets/
│   └── tailwind.css         # Tailwind v4 with Linear design tokens
│
└── public/
    └── icon/                # Extension icons (16-128px)
```

---

## Technology Stack

- **Framework**: [WXT](https://wxt.dev/) - Modern web extension framework with Vite
- **UI Library**: React 19 with TypeScript
- **Styling**: Tailwind CSS v4
- **Components**: Radix UI primitives for accessibility
- **Keyboard Detection**: tinykeys for shortcut listening
- **Build Tool**: Vite (via WXT)
- **Package Manager**: Bun 1.3.2
- **Code Quality**: Ultracite (Biome preset)
- **Storage**: Chrome Storage API

---

## How the Learning System Works

### 1. Observation Phase (First 30 Actions)

When you first install the extension, it silently observes your workflow:
- Tracks which buttons you click most frequently
- Identifies your common patterns without showing hints
- Builds a baseline understanding of your Linear usage

### 2. Adaptive Lifecycle States

Each shortcut progresses through intelligent lifecycle states:

```
unobserved → observing → ready → learning → mastered
                                      ↓
                                  forgotten
```

- **Unobserved**: Shortcut hasn't been used yet
- **Observing**: Tracking usage patterns (no hints shown)
- **Ready**: Enough data collected, ready to start teaching
- **Learning**: Actively showing hints with progressive frequency
- **Mastered**: You've consistently used the keyboard shortcut
- **Forgotten**: Previously mastered but detected regression

### 3. Intelligent Hint Timing

The extension decides whether to show a hint based on:

- **Complexity scoring**: Simple shortcuts (1 key) need fewer repetitions to master than complex ones (3+ keys)
- **Usage patterns**: Frequently-clicked actions get priority in "High Impact" mode
- **Learning mode**: Always (every time), Progressive (decreasing frequency), or Minimal (2x only)
- **Smart throttling**: Prevents showing too many hints in one session/hour/day
- **Spaced repetition**: Increases intervals between hints as you progress

### 4. Real-Time Feedback

- **Mouse detection**: Catches clicks on Linear buttons via CSS selector matching
- **Keyboard detection**: Listens for actual keyboard shortcut usage with tinykeys
- **State updates**: Immediately updates learning state when you use shortcuts correctly
- **Toast display**: Shows beautiful, non-intrusive notifications with shortcut info

### 5. Progress Tracking

- **Per-shortcut statistics**: Click count, hint count, keyboard usage, mastery level
- **Global metrics**: Overall mastery percentage, shortcuts learned, learning velocity
- **Visual dashboard**: Charts and progress bars in the extension popup
- **Memory persistence**: All data stored locally via Chrome Storage API

---

## Customization & Extension

### Adding New Shortcuts

To add support for additional Linear shortcuts, edit `src/lib/shortcuts.ts`:

```typescript
{
  id: 'unique-action-id',
  shortcut: '⌘ K',              // Display format (with spaces)
  keys: ['$mod+K'],             // tinykeys format for detection
  description: 'Open command menu',
  category: 'general',          // Category for grouping
  selector: '[aria-label="Command menu"]', // CSS selector for button
  complexity: 1,                // 1 = simple, 2 = moderate, 3 = complex
  isSequence: false,            // true for sequential shortcuts (e.g., G then I)
}
```

**Complexity guidelines:**
- **1 (Simple)**: Single key or modifier + single key (e.g., `C`, `⌘K`)
- **2 (Moderate)**: Two modifiers + key (e.g., `⌘⇧P`)
- **3 (Complex)**: Sequential shortcuts or 3+ keys (e.g., `G I`, `⌘⇧⌥D`)

### Modifying Learning Behavior

Key files to adjust:
- **`src/lib/adaptive-learning.ts`**: Core algorithm, thresholds, lifecycle states
- **`src/lib/types/learning.ts`**: TypeScript types for learning system
- **`src/lib/storage.ts`**: Storage schema and defaults

### Tailwind Configuration

Edit `tailwind.config.js` to customize the design system:
- Custom color palette (LCH color space)
- Typography (Inter font stack)
- Spacing and sizing scales
- Custom animations

### WXT Configuration

Modify `wxt.config.ts` for extension metadata:
- Name, description, version
- Browser permissions
- Content script injection rules
- Icon paths

---

## Debugging & Troubleshooting

### Development Debugging

**View extension logs:**
1. Open DevTools on linear.app (F12 or Cmd+Option+I)
2. Look for console logs prefixed with extension info
3. Check for detected actions, shown hints, and state changes

**Inspect storage:**
```javascript
// In browser console on linear.app
chrome.storage.sync.get(null, console.log)  // View all storage
chrome.storage.sync.get('learningConfig', console.log)  // Specific key
```

**Clear all learning data:**
```javascript
chrome.storage.sync.clear()  // Reset everything
```

Or use the "Reset Learning Data" button in the extension popup settings.

### Common Issues

**Hints not showing:**
- Check if you're still in observation phase (first 30 actions)
- Verify the shortcut is enabled in popup → Shortcuts tab
- Check if daily/session limits have been reached in Settings
- Confirm you're clicking elements with registered selectors

**Keyboard shortcuts not detected:**
- Ensure you're pressing the exact key combination
- Check if another extension is intercepting the shortcut
- Sequential shortcuts (e.g., G then I) require quick succession

**Extension not loading in dev mode:**
```bash
# Clear WXT cache and rebuild
rm -rf .wxt
bun run dev
```

**Build failures:**
```bash
# Clean install
rm -rf node_modules .wxt .output
bun install
bun run compile  # Check for type errors
bun run build
```

**Hot reload not working:**
- Close and reopen the browser tab
- Restart the dev server
- Check terminal for build errors

### Performance Debugging

**Monitor learning state:**
Open the extension popup and check the Progress tab for:
- Current observation phase status
- Shortcuts in each lifecycle state
- Recent hint activity

**Check selector accuracy:**
If buttons aren't being detected, inspect the element in DevTools and verify the selector in `src/lib/shortcuts.ts` matches the actual DOM structure.

---

## Contributing

Contributions are welcome! This project follows strict code quality standards.

### Before You Start

1. Read `CLAUDE.md` for coding standards (Ultracite/Biome)
2. Familiarize yourself with the adaptive learning algorithm
3. Test changes manually in Chrome and Firefox

### Development Process

```bash
# 1. Fork and clone the repo
git clone <your-fork-url>
cd linear-shortcut-nudger

# 2. Install dependencies
bun install

# 3. Create a feature branch
git checkout -b feature/your-feature-name

# 4. Make changes and test
bun run dev
bun run compile  # Type checking
bun run check    # Linting

# 5. Fix any issues
bun run fix      # Auto-fix linting issues

# 6. Commit and push
git commit -m "feat: your feature description"
git push origin feature/your-feature-name

# 7. Open a pull request
```

### Code Standards

- **Type safety**: Explicit types for function parameters and return values
- **Modern JavaScript**: `const` by default, arrow functions, async/await
- **React patterns**: Function components, proper hook dependencies
- **Accessibility**: Semantic HTML, ARIA attributes
- **No console.log**: Use proper logging utilities
- **Format before commit**: `bun run fix` runs Biome formatter/linter

### Testing Checklist

- [ ] Extension loads in Chrome
- [ ] Extension loads in Firefox
- [ ] Toasts appear when clicking Linear buttons
- [ ] Keyboard shortcuts are detected correctly
- [ ] Settings persist across browser restarts
- [ ] Statistics update in real-time
- [ ] No console errors
- [ ] Type checking passes (`bun run compile`)
- [ ] Linting passes (`bun run check`)

---

## FAQ

**Q: How long does the observation phase last?**
A: The first 30 actions you take on Linear. You can skip it in Settings → "Skip Observation Phase".

**Q: Can I disable specific shortcuts?**
A: Yes! Open the popup → Shortcuts tab → toggle individual shortcuts on/off.

**Q: How is mastery determined?**
A: Based on keyboard usage ratio and complexity. Simple shortcuts need 3+ keyboard uses, complex ones need 7+.

**Q: Does this work with Linear's mobile app?**
A: No, this is a browser extension for the web app only.

**Q: Where is my data stored?**
A: Locally in your browser using Chrome Storage API. No data is sent to external servers.

**Q: Can I export my learning statistics?**
A: Not yet, but this is planned for a future release.

**Q: What if Linear updates their UI and selectors break?**
A: Open an issue on GitHub with details. We'll update the selectors promptly.

---

## License

MIT License - see LICENSE file for details.

---

## Credits

- **Built with**: [WXT Framework](https://wxt.dev/)
- **Inspired by**: Linear's keyboard-first philosophy
- **UI components**: [Radix UI](https://www.radix-ui.com/)
- **Keyboard handling**: [tinykeys](https://github.com/jamiebuilds/tinykeys)
