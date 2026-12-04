// ═══════════════════════════════════════════════════════════════════════════
// Morrow's lines on the Atlas (design §15.1). Data only. Each line is 15 words
// or fewer. Morrow never directs the child to a particular kingdom or order.
// ═══════════════════════════════════════════════════════════════════════════

/** Shown only before any kingdom has ever been entered (design §15.1, option W-A). */
export const WELCOME_LINES = [
  "Look! The Enchanted Atlas, a whole world waiting for curious explorers.",
  "Six lands glow around our castle. You can visit any of them.",
  "Which land makes you most curious? Tap it and we'll peek inside.",
] as const;

/** One line per tap on the castle, cycling. */
export const CASTLE_LINES = [
  "That's our Society castle, home of every curious explorer!",
  "I keep the Society's secrets up in the tallest tower.",
  "Every golden road starts at our front door.",
  "Each golden road leads somewhere wonderful. Pick any you like!",
] as const;

/** As built: no "Enter" button any more. Pointing or a first tap peeks; tapping the land visits. */
export const HELP_LINE = "Peek at any land you like, then tap it to visit!";
/** Only when pan and zoom controls are shown. */
export const HELP_ZOOM_LINE =
  "Use the plus and minus buttons to look closer, or drag the map.";

export const ENTER_LINE = "Off we go! Stay curious!";

/** A static caption, not spoken and not a live region. */
export const IDLE_CAPTION = "Where shall we explore?";
