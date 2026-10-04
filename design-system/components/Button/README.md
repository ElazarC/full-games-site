The arcade-press button: a solid fill that sits on a 4px night base, rises on hover and sinks on press.

- **Primary** `fg-btn`: coral fill, night text. The single most important action in view; at most one per area.
- **Secondary** `fg-btn fg-btn--secondary`: lime fill. The alternative action, beside the primary or alone. WhatsApp buttons use this style with a chat icon in night, never WhatsApp green.
- **Outline** `fg-btn fg-btn--outline`: 2px `line` border, no base. Service actions (price list, call, navigate). Must not compete with the primary.
- **Text link** `fg-link`: `ink` with a 2px coral underline and a left arrow (←) for "continue".
- Sizes: `fg-btn--lg` 60px / 20px text / 32px padding (hero, page end, pay, check date) · default 52px / 18px / 24px · `fg-btn--sm` 44px / 16px / 18px (cards, tables). `fg-btn--block` is full width: use it for closing buttons on mobile. `fg-btn--float` is the pill-shaped floating button.
- States: hover rises 2px with a 6px base (150ms); press sinks 4px and the base disappears (80ms); focus is a 3px `focus` ring; loading swaps the label ("שולחים..."); success is lime with ✓; disabled is `disabled` fill with a written reason next to it. With reduced motion only the colour changes.

You provide the label, the destination and the `cta_id`. Labels start with the action or the destination, 2-4 words, no "לחצו כאן", no exclamation marks. The same destination always carries the same label.
