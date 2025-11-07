import { Z_INDEX_TOAST } from "@/lib/constants";
import { KeyboardShortcut } from "../shortcuts/keyboard-shortcut";

type ToastProps = {
  shortcut: string;
  isSequential?: boolean;
  onDismiss: () => void;
  isVisible: boolean;
};

/**
 * Toast notification that teaches users keyboard shortcuts.
 * Displays when user performs an action that has a keyboard shortcut alternative.
 */
export function Toast({
  shortcut,
  isSequential = false,
  onDismiss,
  isVisible,
}: ToastProps) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        maxWidth: '380px',
        pointerEvents: 'auto',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        transform: isVisible ? 'translateY(0)' : 'translateY(100px)',
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: Z_INDEX_TOAST,
      }}
    >
      <div
        style={{
          backgroundColor: '#2C2C2C',
          color: '#ffffff',
          padding: '12px 16px',
          borderRadius: '8px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5), 0 2px 6px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          minWidth: '300px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexWrap: 'wrap',
              fontSize: '13px',
              color: '#E6EDF3',
              lineHeight: '1.4',
              fontWeight: 400,
            }}
          >
            <span>Next time, hit</span>
            <KeyboardShortcut shortcut={shortcut} isSequential={isSequential} />
            <span>to do this instantly!</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            title="Dismiss"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#6E7681',
              cursor: 'pointer',
              padding: 0,
              width: '16px',
              height: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '3px',
              transition: 'all 0.15s ease',
              fontSize: '18px',
              lineHeight: 1,
              flexShrink: 0,
              marginTop: '1px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#E6EDF3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#6E7681';
            }}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
