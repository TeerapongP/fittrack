
# FITTRACK design system

FITTRACK defaults to a white and sky blue theme. Users can choose Dark in Profile or Settings under Appearance. The preference is stored separately from health records in the browser and applies before React loads. Dark mode keeps the blue accents on deep navy surfaces.

## Theme tokens

The palette in `public/theme.css` is shared by the app and offline page. `app/globals.css` maps those semantic variables to Tailwind v4 and shadcn/ui names for components, charts, and navigation. The existing components use the variables directly.

| Token | Light value | Use |
| --- | --- | --- |
| Background | `#F0F7FF` | Page canvas |
| Card | `#FFFFFF` | Cards, navigation, dialogs |
| Primary | `#2563EB` | Main actions, charts, focus rings |
| Secondary | `#38BDF8` | Chart details and progress bars |
| Accent | `#DBEAFE` | Icon tiles and active navigation |
| Foreground | `#0F172A` | Main text |
| Muted foreground | `#64748B` | Supporting text on white |
| Border | `#E2E8F0` | Card and table boundaries |
| Success, warning, error | `#10B981`, `#F59E0B`, `#F43F5E` | Status accents with dedicated text and surface colors |

Use the darker supporting text token on tinted backgrounds. Use the state text tokens for status labels instead of the brighter status accents. Corners range from 12 px for controls to 20 px for cards. Badge pills and avatars keep their rounded shape.

## Layout and interaction

- Geist and Noto Sans Thai are served locally. Metrics use bold tabular figures.
- The dashboard features current weight and the proportion of goals marked complete. Charts and metrics use saved records. Loading placeholders transition to the existing empty states when no records are present.
- Mobile and tablet use the bottom navigation and floating quick add button. Desktop uses a sidebar and a top bar.
- Dialogs use native focus containment and support Escape to close. Buttons and fields have visible keyboard focus. Skeleton, toast, and progress animations respect reduced motion.
- The service worker caches only the public offline page and palette.
