export type Shortcut = {
  id: string;
  shortcut: string;
  description: string;
  category:
    | "general"
    | "navigation"
    | "issues"
    | "projects"
    | "list"
    | "inbox"
    | "filters"
    | "editor"
    | "comments";
  selector: string;
  innerText?: Array<string | RegExp>;
  isSequential?: boolean;
};
// Keys to ignore
// a:not([aria-label="Back to app"])
export const LINEAR_SHORTCUTS: Shortcut[] = [
  // ===== GENERAL =====
  {
    id: "save-submit",
    shortcut: "⌘ Enter",
    description: "Save or submit",
    category: "general",
    selector: 'button:has([aria-label*="submit" i])',
  },
  {
    id: "open-search",
    shortcut: "/",
    description: "Open search",
    category: "general",
    selector: 'button[aria-label="Search workspace"]',
  },
  {
    id: "open-help",
    shortcut: "?",
    description: "Open help",
    category: "general",
    selector: 'button[aria-label="Open Help menu"]',
  },
  {
    id: "open-shortcuts",
    shortcut: "⌘ /",
    description: "Open shortcuts",
    category: "general",
    selector: 'li[id*="shortcuts"]',
  },
  {
    id: "logout",
    shortcut: "⌥ ⇧ Q",
    description: "Log out",
    category: "general",
    selector: 'li[id*="log-out"]',
    isSequential: true,
  },

  // ===== NAVIGATION =====
  {
    id: "toggle-left-sidebar",
    shortcut: "[",
    description: "Toggle left sidebar",
    category: "navigation",
    selector: 'button[aria-label="Menu"]',
  },
  {
    id: "go-inbox",
    shortcut: "G I",
    description: "Go to inbox",
    category: "navigation",
    selector: 'a[href*="/inbox"]',
    isSequential: true,
  },
  {
    id: "go-my-issues",
    shortcut: "G M",
    description: "Go to my issues",
    category: "navigation",
    selector: 'a[href*="/my-issues"]',
    isSequential: true,
  },
  {
    id: "go-triage",
    shortcut: "G T",
    description: "Go to triage",
    category: "navigation",
    selector: 'a[href*="/triage"]',
    isSequential: true,
  },
  {
    id: "go-drafts",
    shortcut: "G D",
    description: "Go to drafts",
    category: "navigation",
    selector: 'a[href*="/drafts"]',
    isSequential: true,
  },
  {
    id: "go-active",
    shortcut: "G A",
    description: "Go to active issues",
    category: "navigation",
    selector: 'a[href*="/active"]',
    isSequential: true,
  },
  {
    id: "go-backlog",
    shortcut: "G B",
    description: "Go to backlog",
    category: "navigation",
    selector: 'a[href*="/backlog"]',
    isSequential: true,
  },
  {
    id: "go-archive",
    shortcut: "G X",
    description: "Go to archived issues",
    category: "navigation",
    selector: 'li[id="2open-archive"]',
    isSequential: true,
  },
  {
    id: "go-all-issues",
    shortcut: "G E",
    description: "Go to all issues",
    category: "navigation",
    selector: 'a[href*="/team"][href*="/all"]',
    isSequential: true,
  },
  {
    id: "go-cycles",
    shortcut: "G C",
    description: "Go to cycles",
    category: "navigation",
    selector: 'a[href*="/cycles"]',
    isSequential: true,
  },
  {
    id: "go-current-cycle",
    shortcut: "G V",
    description: "Go to current cycle",
    category: "navigation",
    selector: 'a[href*="/cycle/current"]',
    isSequential: true,
  },
  {
    id: "go-upcoming-cycle",
    shortcut: "G W",
    description: "Go to upcoming cycle",
    category: "navigation",
    selector: 'a[href*="/cycle/upcoming"]',
    isSequential: true,
  },
  {
    id: "go-projects",
    shortcut: "G P",
    description: "Go to projects",
    category: "navigation",
    selector: 'a:not([aria-label="Back to app"])[href*="/projects/all"]',
    isSequential: true,
  },
  {
    id: "go-settings",
    shortcut: "G S",
    description: "Go to settings",
    category: "navigation",
    selector: 'a[href*="/account/preferences"]',
    isSequential: true,
  },
  {
    id: "go-initiatives",
    shortcut: "G N",
    description: "Go to initiatives",
    category: "navigation",
    selector: 'a[href*="/initiatives"]',
    isSequential: true,
  },
  {
    id: "show-display-options",
    shortcut: "⇧ V",
    description: "Show display options",
    category: "navigation",
    selector: 'button[aria-label="Display options"]',
  },

  // ===== ISSUES =====
  {
    id: "new-issue",
    shortcut: "C",
    description: "New issue",
    category: "issues",
    selector: 'button[aria-label="Create new issue"]',
  },
  {
    id: "assign-issue",
    shortcut: "A",
    description: "Assign issue to user",
    category: "issues",
    // TODO: Find out a way to pinpoint the element when the user is assigned
    selector: "button",
    innerText: ["Assign"],
  },
  {
    id: "change-labels",
    shortcut: "L",
    description: "Change labels",
    category: "issues",
    selector: "button[aria-label*='Add label']",
  },
  {
    id: "change-status",
    shortcut: "S",
    description: "Change issue status",
    category: "issues",
    selector: "button",
    innerText: [
      "Done",
      "Todo",
      "Backlog",
      "In Progress",
      "Cancelled",
      "Duplicate",
    ],
  },
  {
    id: "change-priority",
    shortcut: "P",
    description: "Change priority",
    category: "issues",
    selector: "button",
    innerText: ["Set priority", "Urgent", "High", "Medium", "Low"],
  },
  {
    id: "change-estimate",
    shortcut: "⇧ E",
    description: "Change estimate",
    category: "issues",
    selector: "button",
    innerText: ["Set estimate", /^\b\d+\s+Point\b$/],
  },
  {
    id: "set-due-date",
    shortcut: "⇧ D",
    description: "Set due date",
    category: "issues",
    selector:
      "li[id*='custom'], li[id*='tomorrow'], li[id*='end-of-this-week'], li[id*='in-one-week'], li[id*='end-of-this-cycle'], li[id*='end-of-next-cycle'], input[placeholder='Add due date']",
  },
  {
    id: "remove-due-date",
    shortcut: "⌘ ⇧ D",
    description: "Remove due date",
    category: "issues",
    selector: "li[id*='remove-due-date']",
  },
  {
    id: "rename",
    shortcut: "⇧ R",
    description: "Rename issue",
    category: "issues",
    selector: "li[id*='rename']",
  },
  {
    id: "subscribe-issue",
    shortcut: "⇧ S",
    description: "Subscribe to issue",
    category: "issues",
    selector:
      'button[aria-label="Subscribe to issue"], li[id*="subscribe"], li[id*="unsubscribe"]',
  },
  {
    id: "create-sub-issue",
    shortcut: "⌘ ⇧ O",
    description: "Create sub-issue",
    category: "issues",
    selector: 'button[aria-label="Create new sub-issue"], li[id*="sub-issue"]',
  },
  {
    id: "add-to-cycle",
    shortcut: "⇧ C",
    description: "Add to cycle",
    category: "issues",
    // TODO: Add a separate innertext selector, so no-cycle will match without checking for inner text
    selector: "button, li[id*='no-cycle'], a[id*='cycle']",
    innerText: ["Add to cycle", /Cycle\s+\d+/],
  },
  {
    id: "add-to-project",
    shortcut: "⇧ P",
    description: "Add to project",
    category: "issues",
    selector: "button",
    // TODO: Find out a way to match when the project is already selected
    innerText: ["Add to project"],
  },
  {
    id: "mark-favorite",
    shortcut: "⌥ F",
    description: "Mark as favorite",
    category: "issues",
    selector:
      'button[aria-label*="favorite" i], li[id*="favorite"], li[id*="remove-from-favorites"]',
  },
  {
    id: "delete-issue",
    shortcut: "⌘ ⌫",
    description: "Delete issue",
    category: "issues",
    selector: "li[id*='delete']",
  },
  {
    id: "copy-issue-url",
    shortcut: "⌘ ⇧ ,",
    description: "Copy issue URL",
    category: "issues",
    selector: 'button[aria-label="Copy issue URL"], li[id*="copy-url"]',
  },
  {
    id: "copy-issue-id",
    shortcut: "⌘ .",
    description: "Copy issue id",
    category: "issues",
    selector: 'button[aria-label="Copy issue ID"], li[id*="copy-id"]',
  },
  {
    id: "copy-branch-name",
    shortcut: "⌘ ⇧ .",
    description: "Copy git branch name",
    category: "issues",
    selector:
      'button[aria-label="Copy branch name"], li[id*="copy-git-branch-name"]',
  },
  {
    id: "copy-title",
    shortcut: "⌘ ⇧ '",
    description: "Copy issue title",
    category: "issues",
    selector: 'li[id*="copy-title"]',
  },
  {
    id: "copy-title-as-link",
    shortcut: "⌘ ⇧ '",
    description: "Copy issue title as link",
    category: "issues",
    selector: 'li[id*="copy-title-as-link"]',
  },
  {
    id: "copy-content-as-markdown",
    shortcut: "⌘ ⌥ C",
    description: "Copy issue content as markdown",
    category: "issues",
    selector: 'li[id*="copy-content-as-markdown"]',
  },

  // ===== PROJECTS =====
  {
    id: "new-project",
    shortcut: "N P",
    description: "New project",
    category: "projects",
    selector: "button[aria-label='Add project']",
    isSequential: true,
  },
  {
    id: "change-project-status",
    shortcut: "P S",
    description: "Change project status",
    category: "projects",
    selector:
      "[data-column-id='status'] button[data-detail-property-button=true]",
    isSequential: true,
  },
  {
    id: "change-project-lead",
    shortcut: "P A",
    description: "Change project lead",
    category: "projects",
    selector:
      "[data-column-id='lead'] button[data-detail-property-button=true]",
    isSequential: true,
  },
  {
    id: "copy-project-url",
    shortcut: "⌘ ⇧ C",
    description: "Copy project URL",
    category: "projects",
    selector: "button[aria-label='Copy page URL']",
  },

  // ===== LIST / BOARD =====
  {
    id: "select-item",
    shortcut: "X",
    description: "Select item",
    category: "list",
    selector: '[data-list-wrapper="true"] input[type="checkbox"]',
  },
  {
    id: "select-all",
    shortcut: "⌘ A",
    description: "Select all items",
    category: "list",
    selector: '[role="checkbox"]',
  },
  {
    id: "toggle-layout",
    shortcut: "⌘ B",
    description: "Toggle layout view",
    category: "list",
    // TODO: Check why this is not working
    selector:
      "button[role='tab'][aria-label='Board'], button[role='tab'][aria-label='List']",
  },

  // ===== FILTERS =====
  {
    id: "add-filter",
    shortcut: "F",
    description: "Add filter",
    category: "filters",
    selector: 'button[aria-label="Add filter"]',
  },
  {
    id: "clear-filters",
    shortcut: "⌥ ⇧ F",
    description: "Clear all filters",
    category: "filters",
    selector: "button",
    innerText: ["Clear Filters"],
  },

  // ===== EDITOR =====
  {
    id: "editor-bold",
    shortcut: "⌘ B",
    description: "Bold",
    category: "editor",
    selector: 'button[aria-label*="Bold" i]',
  },
  {
    id: "editor-italic",
    shortcut: "⌘ I",
    description: "Italic",
    category: "editor",
    selector: 'button[aria-label*="Italic" i]',
  },
  {
    id: "editor-underline",
    shortcut: "⌘ U",
    description: "Underline",
    category: "editor",
    selector: 'button[aria-label*="Underline" i]',
  },
  {
    id: "editor-link",
    shortcut: "⌘ K",
    description: "Turn text into link",
    category: "editor",
    selector: 'button[aria-label*="Link" i]',
  },
  {
    id: "editor-code",
    shortcut: "⌘ E",
    description: "Inline code",
    category: "editor",
    selector: 'button[aria-label*="Code" i]',
  },
  {
    id: "attach-file",
    shortcut: "⌘ ⇧ U",
    description: "Attach image/file",
    category: "editor",
    selector: 'button[aria-label="Attach images, files or videos"]',
  },
];

// Helper function to find shortcut by element
export function findShortcutByElement(element: Element): Shortcut | null {
  for (const shortcut of LINEAR_SHORTCUTS) {
    if (!shortcut.selector) {
      continue;
    }

    try {
      // First try standard CSS selector matching
      if (
        element.matches(shortcut.selector) ||
        element.closest(shortcut.selector)
      ) {
        if (
          shortcut.innerText &&
          shortcut.innerText.length > 0 &&
          !shortcut.innerText.some((text) =>
            text instanceof RegExp
              ? text.test(element.textContent)
              : text === element.textContent
          )
        ) {
          continue;
        }
        return shortcut;
      }
    } catch (_error) {
      // Invalid selector, skip
      console.warn(
        `Invalid selector for shortcut ${shortcut.id}:`,
        shortcut.selector
      );
    }
  }
  return null;
}
