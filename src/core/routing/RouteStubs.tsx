// ─── Spec 1 Route Stubs ──────────────────────────────────────────────────────
// Placeholder scenes for /atlas and /realm/:realmId.
// Kept in a component-only file so React Fast Refresh works for routes.tsx.
// Each stub is replaced by its real scene in Specs 3–4.

const stubStyle = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#0D0A1A',
  color: '#F5EDD6',
  fontFamily: 'sans-serif',
} as const

/**
 * LEGACY / TEST-ONLY. The Spec 01 placeholder for /atlas.
 * The live router no longer uses it: /atlas renders the Enchanted Atlas (Spec 03).
 * It stays exported only because approved Spec 02 tests import it.
 * Do not import it from application code.
 */
export function AtlasStub() {
  // Spec 3: Enchanted Atlas
  return <div style={stubStyle}>Enchanted Atlas — Coming in Spec 3</div>
}

/**
 * LEGACY / TEST-ONLY. The Spec 01 placeholder for /realm/:realmId.
 * The live router no longer uses it: /realm/:realmId renders RealmRoute (Spec 04).
 * It stays exported only because approved Spec 02 tests import it.
 * Do not import it from application code.
 */
export function RealmStub() {
  // Spec 4: Realm Hub
  return <div style={stubStyle}>Realm Hub — Coming in Spec 4</div>
}
