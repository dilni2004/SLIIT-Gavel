# SLIIT Gavel Club component descriptions

46 components. Words in `code` are token names, the same in `design-tokens.json`, `tokens.css` and Figma variables. In Figma, make each component a component set with a property called **State** whose values are the rows of its state table.

## Actions

### Button

Starts an action.

**Parts:** Label; optional 24px pixel icon before it; optional spinner.

**Variants:** Primary, secondary (outline), quiet, danger, spotlight (public pages only). Sizes: sm 32px, md 48px, lg 56px. Radius `radius-pill`, style `label`.

| State | How it looks and behaves |
|---|---|
| Default | `primary` fill, `on-primary` text |
| Hover | `primary-hover` fill, `duration-fast` |
| Focus | `focus` ring, 3px, 2px gap |
| Pressed | `primary-active` fill, scale 0.97 |
| Loading | Spinner replaces the icon, label says what is happening, width stays the same, second press ignored |
| Disabled | `disabled` fill, `on-disabled` text |

**Accessibility:** Use a real `<button>`. While loading set `aria-busy="true"` and keep focus. Explain a disabled button in text beside it.

**Screen sizes:** Full width below 640px when it is the only action in a form.

**Do:** Start with a verb: "Verify payment".

**Don't:** Put two primary buttons in one view.

### IconButton

A button with only an icon, for well-known actions.

**Parts:** 24px pixel icon in a 48px circle.

**Variants:** Quiet, secondary, toggle.

| State | How it looks and behaves |
|---|---|
| Default | Transparent, `ink` icon |
| Hover | `surface-muted` fill, tooltip after 500ms |
| Focus | `focus` ring, 3px, 2px gap, tooltip at once |
| Pressed | `line` fill |
| On (toggle) | `secondary-soft` fill, `on-secondary-soft` icon |
| Disabled | `on-disabled` icon |

**Accessibility:** Needs `aria-label` that names the action. Toggles use `aria-pressed`.

**Screen sizes:** Stays 48px on every screen.

**Do:** Use for close, edit, search, menu.

**Don't:** Use for an action people have not met before.

### Link

Takes the person to another page.

**Parts:** Text with an underline.

**Variants:** Inline, standalone, external (adds "opens in a new tab").

| State | How it looks and behaves |
|---|---|
| Default | `secondary`, 1px underline |
| Hover | `secondary-hover`, 2px underline |
| Focus | `focus` ring, 3px, 2px gap |
| Pressed | `secondary-active` |
| Visited | Same as default |

**Accessibility:** Use `<a href>`. The words must make sense alone.

**Screen sizes:** Standalone links get a 44px tall touch area.

**Do:** "Read the July agenda".

**Don't:** "Click here", or a link that deletes something.

## Forms

### TextField

One line of typed text.

**Parts:** Label, field, help text or error.

**Variants:** Text, email, number, phone. Height 48px, `radius-md`, style `body`.

| State | How it looks and behaves |
|---|---|
| Default | `surface` fill, 1px `control-line` |
| Hover | Border `ink` |
| Focus | `focus` ring, 3px, 2px gap |
| Filled | Text in `ink` |
| Error | 2px `danger` border, icon and message below |
| Disabled | `disabled` fill |
| Read only | `surface-muted` fill, no border, text can be copied |

**Accessibility:** Label is always visible and tied with `for`. Errors use `aria-invalid` and `aria-describedby`. Say what is wrong and how to fix it.

**Screen sizes:** Full width of its column. Text stays 16px so phones do not zoom.

**Do:** Check when the person leaves the field, then live while they fix it.

**Don't:** Use placeholder text as the label.

### TextArea

Several lines of typed text, such as an evaluation.

**Parts:** Label, field, character count, help or error.

**Variants:** Resizes downwards. Smallest height 120px.

| State | How it looks and behaves |
|---|---|
| Default | As TextField |
| Focus | `focus` ring, 3px, 2px gap |
| Near limit | Count turns `warning` at 90% |
| Over limit | Count turns `danger`, text is kept, saving is blocked |
| Saved draft | Caption "Draft saved" with the time |

**Accessibility:** Announce the count politely at 90% and 100%, not on every key.

**Screen sizes:** Grows with the text on phones, so there is no scroll inside a scroll.

**Do:** Keep a draft when the connection drops.

**Don't:** Cut text off without saying so.

### PasswordField

A secret, with a show button.

**Parts:** Label, field, show or hide button, rules list.

**Variants:** Current password, new password with rules.

| State | How it looks and behaves |
|---|---|
| Default | Hidden characters |
| Shown | Plain text, button says "Hide" |
| Rule met | Tick and `success` text |
| Error | As TextField |
| Caps lock on | Caption "Caps Lock is on" |

**Accessibility:** Button is a toggle with `aria-pressed`. Allow paste and password managers with the right `autocomplete`.

**Screen sizes:** Same on every screen.

**Do:** Show all rules before typing starts.

**Don't:** Say which of ID or password was wrong.

### SearchField

Finds items in the list below it.

**Parts:** Search icon, field, clear button.

**Variants:** Page search, search inside a picker.

| State | How it looks and behaves |
|---|---|
| Default | Icon and placeholder |
| Typing | Clear button appears, search waits 250ms |
| Searching | Spinner replaces the icon, old results stay |
| No results | EmptyState with "Clear search" |
| Error | Banner above the list, with "Try again" |

**Accessibility:** `type="search"` with a label, which may be visually hidden. Announce the number of results.

**Screen sizes:** Full width below 768px.

**Do:** Search by name and university ID.

**Don't:** Empty the list while searching.

### Select

Picks one option from a short fixed list.

**Parts:** Label, field, arrow, list.

**Variants:** Native select for up to 15 options. Use a searchable picker for people.

| State | How it looks and behaves |
|---|---|
| Default | As TextField with an arrow |
| Open | List on `surface` with `shadow-overlay` |
| Focus | `focus` ring, 3px, 2px gap |
| Selected | Tick beside the option |
| Error | As TextField |
| Disabled | As TextField |

**Accessibility:** Prefer the native `<select>`. A custom one must follow the combobox keyboard pattern.

**Screen sizes:** Opens the phone's own list on phones.

**Do:** Put a sensible option first.

**Don't:** Use for two or three options. Use radio buttons.

### Checkbox

Turns one thing on, or picks several from a list.

**Parts:** 24px box, label, optional help.

**Variants:** Single, group, parent with mixed state.

| State | How it looks and behaves |
|---|---|
| Default | 2px `control-line` border |
| Hover | Border `ink` |
| Checked | `secondary` fill, `on-secondary` tick |
| Mixed | `secondary` fill, dash |
| Focus | `focus` ring, 3px, 2px gap |
| Disabled | `disabled` fill |

**Accessibility:** Native input. Group with `<fieldset>` and `<legend>`. The whole row is the touch area.

**Screen sizes:** Rows stay at least 44px tall.

**Do:** Word it as a positive: "Email me reminders".

**Don't:** Use for a setting that applies at once. Use a switch.

### RadioGroup

Picks exactly one of two to five options.

**Parts:** Question, 24px circles, labels.

**Variants:** Stacked, or in a row for two short options.

| State | How it looks and behaves |
|---|---|
| Default | 2px `control-line` border |
| Hover | Border `ink` |
| Selected | `secondary` fill with a dot |
| Focus | `focus` ring, 3px, 2px gap |
| Error | Message under the question |
| Disabled | `disabled` fill |

**Accessibility:** Native inputs in a `<fieldset>`. Arrow keys move and select.

**Screen sizes:** Always stacked below 640px.

**Do:** Show every option at once.

**Don't:** Preselect an answer on sensitive questions.

### Switch

Turns a setting on or off at once.

**Parts:** 56 by 32px track, 20px thumb, label.

**Variants:** With or without help text.

| State | How it looks and behaves |
|---|---|
| Off | `surface` track, `control-line` thumb on the left |
| On | `secondary` track, `on-secondary` thumb on the right |
| Focus | `focus` ring, 3px, 2px gap |
| Saving | Thumb moves at once, returns with a toast if saving fails |
| Disabled | 50% opacity |

**Accessibility:** `role="switch"` on a checkbox. The label does not change with the state.

**Screen sizes:** Label left, switch right on phones.

**Do:** Use for feature settings in the Control Center.

**Don't:** Use inside a form that has a Save button.

### DateTimeField

Picks a date, a time, or both.

**Parts:** Label, native field, time zone caption.

**Variants:** Date, time, date and time, range.

| State | How it looks and behaves |
|---|---|
| Default | As TextField |
| Open | The device's own picker |
| Error | As TextField, for example "The end is before the start" |
| Unavailable date | Cannot be chosen, reason shown in help text |

**Accessibility:** Native inputs, so typing and screen readers work. Write dates in full in text: "Friday 15 January".

**Screen sizes:** Native picker on phones.

**Do:** Show times in Sri Lanka time and say so.

**Don't:** Write 01/02, which can be read two ways.

### FileUpload

Adds a payment slip, photo or spreadsheet.

**Parts:** Drop area, button, file row with progress, remove button.

**Variants:** Single file, several files.

| State | How it looks and behaves |
|---|---|
| Default | 2px dashed `control-line` |
| Drag over | `secondary` border, `secondary-soft` fill |
| Uploading | Progress bar with percent and "Cancel" |
| Done | Thumbnail, file name, size, "Remove" |
| Error | Reason and "Try again", the form is kept |
| Disabled | `disabled` fill |

**Accessibility:** A real button opens the file picker, so dragging is never needed. Announce start, done and failed.

**Screen sizes:** Phones offer the camera or the gallery. The drop text is hidden.

**Do:** State file types and size limit before choosing.

**Don't:** Lose other answers when an upload fails.

### FilterChip

Narrows a list with one tap.

**Parts:** Label, optional count.

**Variants:** Single choice, several choices.

| State | How it looks and behaves |
|---|---|
| Default | 1px `control-line` border |
| Hover | `surface-muted` fill |
| On | `ink` fill, `bg` text |
| Focus | `focus` ring, 3px, 2px gap |
| No matches | Chip stays, count shows 0 |

**Accessibility:** `<button aria-pressed>`. Put chips in a group with a label.

**Screen sizes:** One row that scrolls sideways on phones.

**Do:** Keep the filter in the page address so it can be shared.

**Don't:** Use as a tab.

## Navigation

### Tabs

Switches between views of the same thing.

**Parts:** Tab list, 3px marker, panel.

**Variants:** Text only, with count.

| State | How it looks and behaves |
|---|---|
| Default | `ink-muted` text |
| Hover | `ink` text, `surface-muted` fill |
| Selected | `ink` text, 3px `secondary` marker |
| Focus | Ring inside the tab |
| Loading panel | Skeleton in the panel, tabs stay usable |

**Accessibility:** `tablist`, `tab` and `tabpanel` roles. Arrow keys move, Home and End jump.

**Screen sizes:** Scrolls sideways, and the selected tab scrolls into view.

**Do:** Keep to six tabs or fewer.

**Don't:** Hide required form fields in another tab.

### Breadcrumb

Shows where a page sits.

**Parts:** Links, separators, current page.

**Variants:** Full, short (back link only).

| State | How it looks and behaves |
|---|---|
| Default | Links as Link |
| Current | `ink` text, not a link |
| Long | Middle items collapse to a menu |

**Accessibility:** `<nav aria-label="Breadcrumb">` with `aria-current="page"`.

**Screen sizes:** Only a back link to the parent below 768px.

**Do:** Use in the Control Center, three levels or deeper.

**Don't:** Use on public pages.

### Pagination

Moves through long lists.

**Parts:** Previous, page numbers, next, total.

**Variants:** Numbered, "Load more" for photo albums.

| State | How it looks and behaves |
|---|---|
| Default | `ink` text |
| Hover | `surface-muted` fill |
| Current | `ink` fill, `bg` text |
| Focus | `focus` ring, 3px, 2px gap |
| First or last page | Previous or next is disabled |
| Loading | Old rows stay, dimmed |

**Accessibility:** `<nav aria-label="Pages">`. After a change move focus to the list heading.

**Screen sizes:** Previous, "2 of 9" and next below 640px.

**Do:** Show the total number of items.

**Don't:** Use endless scrolling where people need the footer.

### Stepper

Shows progress through a form with several steps.

**Parts:** Step bars, names, current step.

**Variants:** 2 to 5 steps.

| State | How it looks and behaves |
|---|---|
| To do | `control-line` bar |
| Current | `secondary` bar, `ink` text |
| Done | `success` bar and the word "Done" |
| Error | `danger` bar and "Needs a fix" |

**Accessibility:** An ordered list with `aria-current="step"`. Move focus to the step heading on change.

**Screen sizes:** "Step 2 of 3" and one bar below 640px.

**Do:** Save each step as it is completed.

**Don't:** Use for a form that fits one screen.

## Containers

### Card

Groups one thing and its actions.

**Parts:** Optional picture, title, text, actions.

**Variants:** Plain (1px `line`, `radius-lg`), bold (2px `outline`, `radius-xl`, public pages), link card, selectable.

| State | How it looks and behaves |
|---|---|
| Default | `surface` fill, 24px padding |
| Hover (link card) | Border `ink`, `shadow-raised` |
| Focus | `focus` ring, 3px, 2px gap |
| Selected | 2px `secondary` border, `secondary-soft` fill |
| Loading | Skeleton of the same size |

**Accessibility:** On a link card the title is the link, stretched over the card.

**Screen sizes:** 16px padding below 640px. One column, then 2, then 3.

**Do:** Keep one main action.

**Don't:** Put a card inside a card.

### Accordion

Hides detail until asked for.

**Parts:** Heading, plus or minus sign, panel.

**Variants:** Bold (public FAQ), plain.

| State | How it looks and behaves |
|---|---|
| Closed | Plus sign |
| Open | Minus sign, panel slides in over `duration-base` |
| Hover | `surface-muted` heading |
| Focus | Ring inside the heading |

**Accessibility:** Use `<details>` and `<summary>`. Several can be open at once.

**Screen sizes:** Same on every screen.

**Do:** Write headings as the question people ask.

**Don't:** Hide something everyone needs.

### Modal

Asks for one decision before going on.

**Parts:** Scrim, title, text, actions, close button.

**Variants:** Confirm, short form, delete (type the name to confirm).

| State | How it looks and behaves |
|---|---|
| Opening | Fades and rises 16px over `duration-slow`, `ease-enter` |
| Open | Page behind cannot be used |
| Working | Main button loading, closing blocked |
| Error | Banner inside, entries kept |
| Closing | `duration-base`, `ease-exit` |

**Accessibility:** Use `<dialog>`. Focus goes to the title or first field and returns to the opener. Escape closes unless work would be lost.

**Screen sizes:** Sheet from the bottom, full width, below 640px.

**Do:** Name the action on the button: "Delete role".

**Don't:** Open one modal from another.

### Drawer

Shows details or filters beside the page.

**Parts:** Scrim, title, close button, content, sticky actions.

**Variants:** Right side, bottom sheet.

| State | How it looks and behaves |
|---|---|
| Opening | Slides in over `duration-slow` |
| Open | Page behind cannot be used |
| Unsaved changes | Closing asks first |
| Closing | `duration-base` |

**Accessibility:** Same rules as Modal.

**Screen sizes:** 400px wide from 768px. Bottom sheet, up to 90% tall, below it.

**Do:** Use to edit one row of a table.

**Don't:** Use for a one-line question. Use a modal.

### Menu

A short list of actions behind a button.

**Parts:** Button, list, icons, divider.

**Variants:** Actions, account menu.

| State | How it looks and behaves |
|---|---|
| Closed | Button shows `aria-expanded="false"` |
| Open | `surface` fill, `shadow-overlay`, `duration-base` |
| Item hover | `surface-muted` fill |
| Item focus | `focus` ring, 3px, 2px gap |
| Item disabled | `on-disabled` text and a reason |
| Danger item | `danger` text, last, after a divider |

**Accessibility:** Arrow keys move, Escape closes and returns focus, letters jump.

**Screen sizes:** Bottom sheet below 640px.

**Do:** Keep to seven items.

**Don't:** Hide the main action in it.

## Data

### Table

Compares many records.

**Parts:** Caption, header, rows, row actions, pagination.

**Variants:** Plain, sortable, selectable, stacked on phones.

| State | How it looks and behaves |
|---|---|
| Default | 1px `line` between rows |
| Row hover | `surface-muted` fill |
| Selected | `secondary-soft` fill and a ticked box |
| Sorted | Arrow in the header and `aria-sort` |
| Loading | Five skeleton rows |
| Empty | EmptyState in the table body |
| Error | Banner with "Try again", old rows kept |

**Accessibility:** Real `<table>` with a caption and `<th scope>`. Sort buttons live in the headers.

**Screen sizes:** Below 640px each row becomes a small card with its labels.

**Do:** Align numbers right.

**Don't:** Show more than seven columns by default.

### Badge

Shows a status in one or two words.

**Parts:** Word, optional 16px icon.

**Variants:** Neutral, success, warning, danger, info, selected, gold (Gavelier of the Month).

| State | How it looks and behaves |
|---|---|
| Default | Soft fill with its matching text token |
| Changed | Cross-fades over `duration-fast` |
| Unknown | Neutral with the word "Unknown" |

**Accessibility:** The word carries the meaning, never the colour alone.

**Screen sizes:** Does not wrap.

**Do:** Use the same word everywhere for one status.

**Don't:** Make it look like a button.

### Avatar

Stands for a person.

**Parts:** Photo or initials in a circle.

**Variants:** sm 32px, md 48px, lg 96px, stack of up to 4.

| State | How it looks and behaves |
|---|---|
| Photo | Cropped to a circle with a 2px `outline` |
| No photo | Initials in the display face |
| Loading | Initials until the photo arrives |
| Failed | Initials |
| Former member | Grey photo and the word "Former" |

**Accessibility:** Empty `alt` when the name is beside it, otherwise the name.

**Screen sizes:** sm in tables, md in lists.

**Do:** Ask before publishing a member's photo.

**Don't:** Guess someone's title or gender from it.

## Feedback

### Progress

Shows how far along something is.

**Parts:** Label, bar, value.

**Variants:** Bar, spinner for waits without a known length.

| State | How it looks and behaves |
|---|---|
| Running | `secondary` fill grows over `duration-slow` |
| Unknown length | Spinner with words |
| Done | `success` fill and the word "Done" |
| Failed | Stops, turns `danger`, gives the reason |

**Accessibility:** `role="progressbar"` with a value, or `role="status"` for the spinner.

**Screen sizes:** Full width of its container.

**Do:** Write the value as text: "6 of 10 speeches".

**Don't:** Show a spinner for waits under 300ms.

### Skeleton

Holds the space while content loads.

**Parts:** Grey shapes in the layout of the real content.

**Variants:** Text line, card, table row, avatar.

| State | How it looks and behaves |
|---|---|
| Waiting | Nothing for the first 300ms |
| Loading | Soft pulse |
| Slow (10s) | Adds "Still loading" and "Try again" |
| Reduced motion | No pulse |

**Accessibility:** Hide shapes from screen readers and set `aria-busy` on the region.

**Screen sizes:** Matches the real layout at each size.

**Do:** Match the final height so nothing jumps.

**Don't:** Use it for a button press.

### Toast

Confirms something that just happened.

**Parts:** Icon, message, one action.

**Variants:** Success, undo, failed.

| State | How it looks and behaves |
|---|---|
| Entering | Rises 16px over `duration-base` |
| Shown | 6 seconds, or 10 with an action |
| Paused | Timer stops on hover or focus |
| Leaving | Fades over `duration-fast` |
| Several | Three at most, newest at the bottom |

**Accessibility:** `role="status"`. Anything the person must act on also appears on the page.

**Screen sizes:** Above the bottom tab bar on phones, bottom right from 768px.

**Do:** Offer Undo in place of "Are you sure?" where it can be undone.

**Don't:** Show a form error in it.

### Banner

Tells people about the state of the page or the site.

**Parts:** Icon, title, text, action, optional close.

**Variants:** Info, success, warning, danger, offline.

| State | How it looks and behaves |
|---|---|
| Default | Soft fill with its matching text token |
| Closed | Stays closed for that message |
| Offline | Shows at once, leaves when back online |
| Several | The most serious one only |

**Accessibility:** `role="alert"` only for danger and offline, otherwise `role="status"`.

**Screen sizes:** Action moves under the text below 640px.

**Do:** Say what to do next.

**Don't:** Stack three banners.

### Tooltip

Names an icon or adds a short hint.

**Parts:** Text up to 240px wide.

**Variants:** Above by default, flips when there is no room.

| State | How it looks and behaves |
|---|---|
| Hidden | Nothing |
| Shown on hover | After 500ms, over `duration-fast` |
| Shown on focus | At once |
| Hidden again | Escape, leaving, or losing focus |

**Accessibility:** Tie with `aria-describedby`. It can be hovered without closing.

**Screen sizes:** No hover on phones, so never the only place for information.

**Do:** Keep to one line.

**Don't:** Put a link or button inside.

### EmptyState

Explains why there is nothing here and what to do.

**Parts:** 64px pixel icon, title, text, action.

**Variants:** First use, no results, no permission, all done.

| State | How it looks and behaves |
|---|---|
| First use | What will appear, and the action to start |
| No results | What was searched, and "Clear filters" |
| No permission | Who can give access |
| All done | Small celebration, no action |

**Accessibility:** The title is a heading. The icon is decoration.

**Screen sizes:** Less padding on phones.

**Do:** Be warm and short.

**Don't:** Blame the person.

## Gavel

### TopBar

The bar at the top of public pages.

**Parts:** Club name or logo, links, Log in, main action, menu button on phones.

**Variants:** Public, over the stage (clear background).

| State | How it looks and behaves |
|---|---|
| Top of page | `bg` fill, no border |
| Scrolled | 1px `line` and `shadow-raised` |
| Link hover | `surface-muted` pill |
| Current page | 2px underline |
| Menu open (phone) | Full screen list, focus stays inside |

**Accessibility:** `<header>` and `<nav>`. First item is "Skip to content".

**Screen sizes:** Links move into the menu below 1024px. Log in stays visible.

**Do:** Keep to five links.

**Don't:** Hide it on scroll down.

### SideNav

Main navigation in the logged-in areas.

**Parts:** Current user, links with pixel icons, log out.

**Variants:** Full 264px, icons only 80px.

| State | How it looks and behaves |
|---|---|
| Default | `ink` text |
| Hover | `surface` fill |
| Current | `ink` fill, `bg` text |
| Focus | `focus` ring, 3px, 2px gap |
| Switched user | List changes to that user's area only |

**Accessibility:** `<nav aria-label="Main">`, `aria-current="page"`.

**Screen sizes:** Full from 1280px, icons only from 1024px, replaced by BottomBar below.

**Do:** Show only what this user can open.

**Don't:** Show greyed-out areas of other roles.

### BottomBar

Phone navigation for the logged-in areas.

**Parts:** 3 to 5 items, icon and word.

**Variants:** Member, ExCo.

| State | How it looks and behaves |
|---|---|
| Default | `ink-muted` |
| Current | `secondary-soft` pill, `on-secondary-soft` |
| New items | 8px `danger` dot and hidden text with the count |
| Keyboard open | Hidden |

**Accessibility:** Same rules as SideNav.

**Screen sizes:** Below 1024px only. Adds the phone's safe area at the bottom.

**Do:** Always show the words.

**Don't:** Put an action such as Delete in it.

### UserPicker

Lets a person pick which of their users to log in as.

**Parts:** Greeting, one row per user with icon, role and term.

**Variants:** Login page (after the password), account menu.

| State | How it looks and behaves |
|---|---|
| Default | 2px `control-line` border |
| Hover | `ink` border, `surface-muted` fill |
| Focus | `focus` ring, 3px, 2px gap |
| Opening | `secondary-soft` fill, spinner, other rows off |
| Last used | Listed first with a "Last used" badge |
| Ended role | `disabled` fill and "Ended 31 Dec" |
| Only one user | Skipped, goes straight in |
| Failed | Banner above, list stays |

**Accessibility:** A list of buttons under the heading "Who are you today?". The list loads only after the password is checked.

**Screen sizes:** One column at every size, up to 480px wide.

**Do:** Use the role names the Super Admin set.

**Don't:** Show the list before the password is checked.

### PasscodePanel

Takes the meeting code that marks attendance.

**Parts:** Title, 6 boxes, help, QR option.

**Variants:** Enter a code (member), show a code (VP Membership).

| State | How it looks and behaves |
|---|---|
| Empty | First box focused |
| Typing | Moves on by itself, paste fills every box |
| Checking | Boxes locked, spinner |
| Correct | `success` banner, small pop with `ease-bounce` |
| Wrong | `danger` borders, message, code cleared |
| Expired | "This code has ended. Ask for the new one." |
| Already marked | Says when, no error colour |
| Too many tries | Wait time as text |

**Accessibility:** One input for screen readers, labelled "Meeting code". No time limit on typing.

**Screen sizes:** Boxes shrink to 40px at 360px wide. Number keypad on phones.

**Do:** Allow paste.

**Don't:** Show the code to members.

### MeetingCard

Shows one meeting and its next action.

**Parts:** Date block, theme, time and place, roles open, action.

**Variants:** Public, member, ExCo.

| State | How it looks and behaves |
|---|---|
| Upcoming | Main action "Take a role" or "Come as a guest" |
| Today | Marigold badge "Today", action "Mark attendance" |
| Draft | Neutral badge, ExCo only |
| Full | "All roles taken" |
| Cancelled | `danger` badge, reason, no action |
| Past | Action "See the recap" |

**Accessibility:** The theme is the heading. Date uses `<time>` and is read in full.

**Screen sizes:** Date block moves above the theme below 480px.

**Do:** Lead with the date.

**Don't:** Publish members' names without the published agenda.

### RoleSlot

One meeting role and who has it.

**Parts:** Icon, role, person or "Open", action.

**Variants:** Member view, Education view.

| State | How it looks and behaves |
|---|---|
| Open | "Open" and "Take it" |
| Mine | `secondary-soft` fill, "You" badge, "Give it up" |
| Taken | Name, no action |
| Saving | Spinner in the button |
| Just taken by someone else | Row updates, toast explains |
| Locked | "Ask VP Education" after the sign-up time ends |

**Accessibility:** A list row. The button names the role: "Take Timer".

**Screen sizes:** Button moves under the text below 480px.

**Do:** Explain the role in a line of help.

**Don't:** Let two people hold one slot.

### SpeechTimer

Times a speech with green, amber and red cards.

**Parts:** Time, card name, start, stop and reset.

**Variants:** Screen for the Timer, full screen for the room.

| State | How it looks and behaves |
|---|---|
| Ready | `surface-muted`, 0:00 |
| Running | Time counts up |
| Green | Green fill and the word "Green" |
| Amber | `marigold` fill and the word "Amber" |
| Red | Red fill and the word "Red" |
| Over time | Red stays, extra time shown |
| Paused | Word "Paused" |
| Phone locked | Time is worked out from the start time, so it stays right |

**Accessibility:** Announce each card, never each second. The colour change is a single change, with no flashing.

**Screen sizes:** Time uses up to a quarter of the screen width in full screen.

**Do:** Take the card times from the speech type.

**Don't:** Rely on the colour alone.

### PointsBoard

Ranks members by points for the month.

**Parts:** Rank, name, points, bar.

**Variants:** Running (this month), final.

| State | How it looks and behaves |
|---|---|
| Running | Badge "Still counting" |
| First place | `marigold` bar |
| My row | `secondary-soft` fill and "You" |
| Tie | Same rank for both |
| Updated | Bars grow over `duration-slow` |
| Empty | "No points yet this month" |
| Month closed | Badge "Final" |

**Accessibility:** An ordered list with the points as text.

**Screen sizes:** Same on every screen.

**Do:** Say how points are earned.

**Don't:** Animate every time the page opens.

### GavelierCard

Celebrates the Gavelier of the Month.

**Parts:** Spotlight disc, photo, month, name, reason.

**Variants:** Current, archive.

| State | How it looks and behaves |
|---|---|
| Current | `marigold` disc behind the photo |
| Archive | `surface-muted` disc, smaller |
| No photo | Initials |
| Not chosen yet | Empty spotlight and "Who will it be?" |
| First view | Disc pops once with `ease-bounce` |

**Accessibility:** The name is a heading. Photo `alt` is the name.

**Screen sizes:** Photo above the text below 768px.

**Do:** Say what the person did.

**Don't:** Publish before the person agrees.

### SlipReview

Lets the Treasurer check a payment slip.

**Parts:** Slip picture, amount, member, period, Verify and Reject.

**Variants:** Queue, single.

| State | How it looks and behaves |
|---|---|
| Pending | Both actions ready |
| Zoomed | Slip full screen |
| Saving | Button loading |
| Verified | `success` badge, name and time, Undo toast |
| Rejected | Needs a reason, member is told |
| Amount differs | `warning` banner with both amounts |
| Own payment | Actions hidden, "Someone else must check this" |
| Checked by someone else | Row updates, actions go |

**Accessibility:** The slip has text beside it, since a picture cannot be read aloud. Shortcuts are optional.

**Screen sizes:** Slip above the details below 768px, actions stick to the bottom.

**Do:** Keep this screen calm: no bounce, no marigold.

**Don't:** Let people verify their own payment.

### PermissionGrid

Builds a permission set down to view, create, edit and delete.

**Parts:** Areas as rows, four actions as columns, row and column tick-all.

**Variants:** Edit, read only.

| State | How it looks and behaves |
|---|---|
| Off | Empty box |
| On | Ticked box |
| Mixed | Dash on the tick-all box |
| Needs view | Ticking Edit also ticks View, with a note |
| Changed | Sticky bar "3 changes", Save and Discard |
| Locked | Super Admin's own access cannot be removed |
| Saved | Toast, and the audit log records it |

**Accessibility:** A table. Each box is labelled "Edit payments". Arrow keys are not needed, Tab works.

**Screen sizes:** Below 768px each area is an accordion with four switches.

**Do:** Show how many people the change affects.

**Don't:** Save on every tick.

### ThemeSwitch

Turns the house lights up or down.

**Parts:** Three choices: Device, Light, Dark.

**Variants:** Settings page (three choices), top bar (one icon button).

| State | How it looks and behaves |
|---|---|
| Device | Default, follows the phone or computer |
| Light | Lights up |
| Dark | Lights down |
| Focus | `focus` ring, 3px, 2px gap |
| Changed | Colours fade over `duration-base`, choice is remembered on this device |

**Accessibility:** A radio group named "Theme".

**Screen sizes:** Same on every screen.

**Do:** Apply the theme before the first paint, so the page does not flash.

**Don't:** Change pictures or curtain colours between themes.

### CurtainStage

The front page opening: a curtain parts and a spotlight finds the speaker.

**Parts:** Curtain halves, top drape, stage, drawing, spotlight, headline, two actions, Lights button.

**Variants:** First visit (full), return visit (curtain already open), reduced motion (still).

| State | How it looks and behaves |
|---|---|
| Closed | Curtain covers the stage, headline is already in the page for screen readers |
| Opening | Halves part over `duration-scene` with `ease-curtain` |
| Searching | Spotlight sweeps the dark stage |
| Found | Spotlight lands on the speaker, lights come up |
| Lights down | Spotlight follows the pointer or finger |
| Skipped | Any key, tap or scroll ends the opening at once |
| Reduced motion | Opens fully lit, nothing moves |

**Accessibility:** The drawing is one image with a text description. Everything in it is also in the page text. Nothing flashes.

**Screen sizes:** The drawing zooms in on the speaker and the name below 768px. Actions stack.

**Do:** Run the opening once per visit.

**Don't:** Block the buttons while it plays.
