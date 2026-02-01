import { primitives } from './primitives';
import { semantics } from './semantics';

/**
 * Component Tokens (UI Component specific)
 * 특정 UI 컴포넌트에 적용되는 가장 구체적인 토큰 레벨
 *
 * 글로벌 시맨틱 토큰을 건드리지 않고 특정 컴포넌트만 수정할 때 유용
 */

// ============================================================================
// Component Tokens Object
// ============================================================================

export const components = {
  // ==========================================================================
  // Button
  // ==========================================================================
  button: {
    primary: {
      light: {
        background: semantics.color.light.primary.main,
        text: semantics.color.light.primary.onPrimary,
        border: 'transparent',
        backgroundPressed: semantics.color.light.primary.dark,
        backgroundDisabled: primitives.color.cream[400],
        textDisabled: primitives.color.slate[400],
      },
      dark: {
        background: semantics.color.dark.primary.main,
        text: semantics.color.dark.primary.onPrimary,
        border: 'transparent',
        backgroundPressed: semantics.color.dark.primary.dark,
        backgroundDisabled: primitives.color.slate[700],
        textDisabled: primitives.color.slate[400],
      },
    },
    secondary: {
      light: {
        background: semantics.color.light.secondary.container,
        text: semantics.color.light.secondary.onContainer,
        border: semantics.color.light.secondary.main,
        backgroundPressed: semantics.color.light.secondary.light,
        backgroundDisabled: primitives.color.cream[300],
        textDisabled: primitives.color.slate[400],
      },
      dark: {
        background: semantics.color.dark.secondary.container,
        text: semantics.color.dark.secondary.onContainer,
        border: semantics.color.dark.secondary.main,
        backgroundPressed: semantics.color.dark.secondary.light,
        backgroundDisabled: primitives.color.slate[800],
        textDisabled: primitives.color.slate[400],
      },
    },
    ghost: {
      light: {
        background: 'transparent',
        text: semantics.color.light.text.primary,
        border: 'transparent',
        backgroundPressed: primitives.color.cream[100],
        backgroundDisabled: 'transparent',
        textDisabled: primitives.color.slate[300],
      },
      dark: {
        background: 'transparent',
        text: semantics.color.dark.text.primary,
        border: 'transparent',
        backgroundPressed: primitives.color.slate[800],
        backgroundDisabled: 'transparent',
        textDisabled: primitives.color.slate[500],
      },
    },
    outline: {
      light: {
        background: 'transparent',
        text: semantics.color.light.primary.main,
        border: semantics.color.light.primary.main,
        backgroundPressed: semantics.color.light.primary.container,
        backgroundDisabled: 'transparent',
        textDisabled: primitives.color.slate[300],
        borderDisabled: primitives.color.cream[400],
      },
      dark: {
        background: 'transparent',
        text: semantics.color.dark.primary.main,
        border: semantics.color.dark.primary.main,
        backgroundPressed: semantics.color.dark.primary.container,
        backgroundDisabled: 'transparent',
        textDisabled: primitives.color.slate[500],
        borderDisabled: primitives.color.slate[700],
      },
    },
  },

  // ==========================================================================
  // Card
  // ==========================================================================
  card: {
    light: {
      background: semantics.color.light.bg.surface,
      border: semantics.color.light.border.default,
      shadow: {
        color: 'rgba(44, 62, 91, 0.08)', // Slate 기반
        offset: { width: 0, height: 2 },
        radius: 8,
        elevation: 2,
      },
    },
    dark: {
      background: semantics.color.dark.bg.surface,
      border: semantics.color.dark.border.default,
      shadow: {
        color: 'rgba(0, 0, 0, 0.3)',
        offset: { width: 0, height: 2 },
        radius: 8,
        elevation: 2,
      },
    },
    borderRadius: 16,
  },

  // ==========================================================================
  // Verse Card (특수 컴포넌트)
  // ==========================================================================
  verseCard: {
    light: {
      background: 'transparent',
      textPrimary: semantics.color.light.text.primary,
      textSecondary: semantics.color.light.text.secondary,
      reference: primitives.color.slate[600], // Slate
    },
    dark: {
      background: 'transparent',
      textPrimary: semantics.color.dark.text.primary,
      textSecondary: semantics.color.dark.text.secondary,
      reference: primitives.color.cream[400],
    },
  },

  // ==========================================================================
  // Bottom Sheet
  // ==========================================================================
  bottomSheet: {
    light: {
      background: semantics.color.light.bg.surface,
      handle: primitives.color.cream[400],
      overlay: 'rgba(44, 62, 91, 0.4)', // Slate 기반
    },
    dark: {
      background: semantics.color.dark.bg.surface,
      handle: primitives.color.slate[600],
      overlay: 'rgba(0, 0, 0, 0.6)',
    },
    borderRadius: 24,
  },

  // ==========================================================================
  // FAB (Floating Action Button)
  // ==========================================================================
  fab: {
    light: {
      background: semantics.color.light.primary.main,
      icon: semantics.color.light.text.inverse,
      shadow: {
        color: 'rgba(254, 66, 2, 0.3)', // Blaze 기반
        offset: { width: 0, height: 4 },
        radius: 8,
        elevation: 6,
      },
    },
    dark: {
      background: semantics.color.dark.primary.main,
      icon: semantics.color.dark.primary.onPrimary,
      shadow: {
        color: 'rgba(255, 106, 47, 0.2)', // Blaze Light 기반
        offset: { width: 0, height: 4 },
        radius: 8,
        elevation: 6,
      },
    },
    size: 56,
    borderRadius: 28,
  },

  // ==========================================================================
  // Input
  // ==========================================================================
  input: {
    light: {
      background: semantics.color.light.bg.surface,
      text: semantics.color.light.text.primary,
      placeholder: semantics.color.light.text.muted,
      border: semantics.color.light.border.default,
      borderFocused: semantics.color.light.primary.main,
      borderError: semantics.color.light.feedback.error,
    },
    dark: {
      background: primitives.color.slate[800],
      text: semantics.color.dark.text.primary,
      placeholder: semantics.color.dark.text.muted,
      border: semantics.color.dark.border.default,
      borderFocused: semantics.color.dark.primary.main,
      borderError: semantics.color.dark.feedback.error,
    },
    borderRadius: 12,
    minHeight: 48,
  },

  // ==========================================================================
  // Category Card
  // ==========================================================================
  categoryCard: {
    light: {
      background: semantics.color.light.bg.surface,
      backgroundSelected: semantics.color.light.primary.container,
      border: semantics.color.light.border.default,
      borderSelected: semantics.color.light.primary.main,
      text: semantics.color.light.text.primary,
      textSecondary: semantics.color.light.text.secondary,
      badge: semantics.color.light.primary.main,
      badgeText: semantics.color.light.text.inverse,
    },
    dark: {
      background: semantics.color.dark.bg.surface,
      backgroundSelected: semantics.color.dark.primary.container,
      border: semantics.color.dark.border.default,
      borderSelected: semantics.color.dark.primary.main,
      text: semantics.color.dark.text.primary,
      textSecondary: semantics.color.dark.text.secondary,
      badge: semantics.color.dark.primary.main,
      badgeText: semantics.color.dark.primary.onPrimary,
    },
    borderRadius: 16,
  },

  // ==========================================================================
  // Icon Button
  // ==========================================================================
  iconButton: {
    light: {
      default: semantics.color.light.icon.default,
      active: semantics.color.light.icon.active,
      liked: semantics.color.light.interactive.liked,
      bookmark: semantics.color.light.interactive.bookmark,
    },
    dark: {
      default: semantics.color.dark.icon.default,
      active: semantics.color.dark.icon.active,
      liked: semantics.color.dark.interactive.liked,
      bookmark: semantics.color.dark.interactive.bookmark,
    },
    touchTargetSize: 48, // 시니어 접근성: 최소 48dp
  },
} as const;

// ============================================================================
// Derived Types
// ============================================================================

/** Button variant type */
export type ButtonVariant = keyof typeof components.button;

/** Component shadow type */
export interface ComponentShadow {
  color: string;
  offset: { width: number; height: number };
  radius: number;
  elevation: number;
}
