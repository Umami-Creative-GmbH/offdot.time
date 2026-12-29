# Accessibility

People use offdot.time to record their working hours, request absences and check their schedule. For many of them it is a required tool at work, so it has to be usable with a keyboard, a screen reader, larger text or a small screen.

This page describes what we have built, what we have checked and what we have not. It is not a claim of WCAG conformance: no full evaluation has been done.

Last reviewed: 29 December 2026.

## Report a barrier

[Open a GitHub issue](https://github.com/Umami-Creative-GmbH/offdot.time/issues/new) and start the title with "Accessibility:". Issues are public, so leave out employee data and anything private. If you prefer not to post publicly, write to hello@time.offdot.eu.

It helps to know:

- what you were trying to do, and on which page
- what happened instead
- your browser, operating system and any assistive technology

Send what you have. Screenshots are optional, and you never need to tell us about a disability.

We track confirmed barriers as GitHub issues, where you can follow the progress.

## What is in place

### Web app

- **Keyboard:** Signed-in pages have a "Skip to content" link, and shared controls show a visible focus ring. Dashboard widgets and custom fields can be reordered with the keyboard as well as by dragging.
- **Schedule:** A shift list with ordinary buttons sits alongside the drag-and-drop calendar, so shifts can be opened without dragging.
- **Screen readers:** The page language is set for each supported language. Many status messages and errors use live regions.
- **Text size:** The account menu offers three text sizes: Default, Comfortable and Large.
- **Color themes:** Light, dark and system themes are available.
- **Motion:** Animations are cut to almost nothing when the device asks for reduced motion.
- **Touch:** Shared buttons, checkboxes and dialog close buttons have a touch area of at least 44 × 44 pixels on touch screens.

### Other apps

- **Windows desktop app:** It sets the page language to the chosen language and respects reduced motion.
- **iOS and Android apps:** These load the web app, so the web app features above apply there too.

## What we have checked

During the interface refresh in November 2026 we ran the automated checker axe 4.12.1 on selected pages, including the dashboard, time tracking, team absences and work balances. Some runs used the dark theme, large text or a phone-sized window. The problems it reported on those pages, such as low contrast and missing labels, were fixed. The recorded results are in [`docs/design/rollout-1692`](docs/design/rollout-1692/README.md).

We also checked keyboard use and visible focus on selected pages, in Chrome.

Automated checks find only some barriers, and these results describe the pages as they were at the time.

## Known limitations

- **Screen readers:** We have not tested systematically with NVDA, JAWS, VoiceOver or TalkBack.
- **Browsers and devices:** Our recorded checks used Chrome. Phone layouts were checked in emulation, not on physical devices.
- **Zoom and high contrast:** Browser zoom and high-contrast modes have not been fully checked.
- **Charts:** The checker could not determine the contrast of some axis labels.
- **Schedule calendar:** Moving a shift by dragging needs a pointer. Instead, open the shift from the shift list and change its date or times there.
- **Exported files:** PDF exports have not been checked for accessibility.
- **Narrow windows:** A long button in a settings card header can be cut off at a width of 768 pixels ([#2479](https://github.com/Umami-Creative-GmbH/offdot.time/issues/2479)).

If one of these blocks you, please report it. That helps us decide what to fix first.

## For contributors

These expectations apply to people and coding agents alike. For any change to the interface:

- Use native elements and the shared components in `apps/webapp/src/components/ui` before building your own.
- Give every control a name and every form field a label, and connect error messages to their field.
- Complete the task with the keyboard only. Check that focus is visible and returns to a sensible place when a dialog closes.
- Offer another way to do anything that relies on dragging.
- Check light and dark themes, the Large text size, a width of about 390 pixels and reduced motion.
- Do not use color alone to show a status.
- In component tests, find controls by role and accessible name where you can.
- Run `bun run lint`, which includes accessibility rules from `jsx-a11y`. A clean result does not replace the checks above.

In the pull request, say what you checked and what you did not. The [UI and UX language](docs/refs/ux-language.md) and [design context](docs/refs/design-context.md) have more detail.

## Keeping this page current

The offdot.time maintainers own this page. Update it in the same pull request when a change adds, fixes or removes something described here. To suggest an improvement, open an issue or a pull request.
