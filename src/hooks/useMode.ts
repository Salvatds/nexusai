/**
 * Legacy hook — mode toggle has been removed.
 * All features are always available. This hook exists
 * only for backwards compatibility with components that import it.
 */
export function useMode() {
  return {
    isAdvanced: true,
    isBasic: false,
    toggleMode: () => {},
  };
}
