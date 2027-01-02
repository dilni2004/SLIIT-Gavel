# Design system

How the SLIIT Gavel website looks and behaves. The style is "minimal playful": black and white first, with violet, marigold and coral as accents. Public pages can be playful. Forms, money and attendance stay calm. ExCo and Super Admin screens look professional, like an admin tool: no characters, no curtain, accents only for status.

| File | What it is |
|---|---|
| [design-tokens.json](design-tokens.json) | Colours (light and dark), text, space, corners, shadows and motion, in the W3C design token format |
| [tokens.css](tokens.css) | The same tokens as CSS variables |
| [component-descriptions.md](component-descriptions.md) | 46 components: parts, variants, states, accessibility, screen sizes, do and don't |
| [Figma file](https://www.figma.com/design/ejBnf2rayRfhBBkUEqPTq5/SLIIT-Gavel-Website) | A small copy for trying out screens: the tokens, the main components, and the screens, kept on separate pages: public pages, log in and register, sign-up questions, visitor area and member area, then the committee (ExCo) screens with one page for each team, and the Super Admin screens |

**These files win.** If Figma and this folder differ, change it here first, then update Figma.

These files are not used by the web app yet. The UI kit work (Tailwind and shadcn/ui) will bring `tokens.css` into `web/`.

## Rules

- Use tokens, never a typed-in colour, size or shadow.
- One primary button in each view.
- Buttons and fields are at least 44px high.
- Text contrast meets WCAG AA in light and dark.
- Colour never carries a meaning alone. Add a word or an icon.
- Dark mode follows the device, and a switch lets the person change it.
- Respect `prefers-reduced-motion`. The front page then opens with the curtain already open and the lights up.
- Check every screen at 360, 768 and 1280px.

## Fonts and icons

- Headings: Bricolage Grotesque. Text: Inter. Both are free under the SIL Open Font License.
- Icons: the free [Streamline](https://www.streamlinehq.com) Pixel set (`@iconify-json/streamline-pixel`, CC BY 4.0). The site must show "Free icons from Streamline" with a normal link to streamlinehq.com.

## Still open

- The club logo. Until it is designed, show the name as text.
