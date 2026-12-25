# Build plan

The plan grows with the project. Only the stage in progress is described in detail. Later stages are added once we know enough about them.

## Status

- **Current stage:** 15, analytics
- **Next step:** tidy the analytics code after the review of the branch
- **Last updated:** 2026-12-25

## Stage 1: App skeleton ✅

Next.js with static export, Tailwind CSS, ESLint, and the first tests.

## Stage 2: Foundations ✅

Prettier, color and font tokens, English and Polish versions, and Framer Motion.

## Stage 3: Cover ✅

The opening section, set as a printed proof.

- Header with the brand and the language switch.
- The cover sheet: role, name printed in overlapping inks, bio, actions, and the profile.
- Cursors that assemble the sheet on load, and a static sheet when motion is reduced.

The stage is done when both languages show the cover without JavaScript and the assembly runs on load.

## Stage 4: Assembly engine ✅

One module for the cursors that assemble a sheet. A sheet wraps its markup in one component, marks the elements the cursors work on, and hands over a scenario: what each cursor does and when, exceptions for single steps, effects in time, and where labels move. The scenario is plain data, and the sheet brings no animation code of its own.

- The module measures the sheet and runs the cursors while it is in view. It finishes the sheet when it is scrolled past, when motion is reduced, or on Tab, and reveals it as it is when a step fails.
- Effects are keyframes interpolated by Framer Motion. Step names are checked by TypeScript, so the markup can only mark steps its scenario knows.
- The module holds its component and hook. The component renders on the server, so only the element the cursors assemble runs in the browser. Its `engine/` knows no React.
- The module grows from data outward: a new effect is scenario data, a new exception is a typed option, and a new action of a cursor is its own module behind one interface, so the frame loop never names an action.
- The cover is the first scenario.
- Every line and branch of the source is tested: `npm run test:coverage` fails below 100%.

The stage is done when the cover runs on the module and adding a sheet means adding its markup and a scenario.

## Stage 5: Quality gates ✅

Every change passes the same gates, run by one command, so that one green run is enough before a release.

- Accessibility: axe checks every component in the unit tests and both language pages in the browser.
- End-to-end tests in Playwright on the exported site, in Chromium, Firefox, and WebKit, on desktop and phone screens: both languages, the cover assembling in view, the finished sheet with reduced motion, on Tab, and without JavaScript.
- `npm run check` runs formatting, lint, types, unit tests with full coverage, the build, and the end-to-end tests.
- Lighthouse is not a gate: it is run by hand in the browser.

The stage is done when `npm run check` passes, and fails as soon as one gate fails.

## Stage 6: SEO ✅

Search engines and social networks read both language pages correctly.

- Each page names its own address, its other language, and its description, and carries structured data about the person.
- The address of the site comes from `SITE_URL` when the site is built. Without it, the site describes itself at its local address.
- Each page has a picture for social networks: a screenshot of itself in its language, taken after the build.
- `sitemap.xml` and `robots.txt` are exported with the pages, and a test keeps the sitemap complete.

The stage is done when the exported pages carry this data, checked by the end-to-end tests.

## Stage 7: Dark theme ✅

The site has a dark version, made the way Tailwind and Next.js recommend.

- The colors are theme tokens, and the dark theme gives them other values in one place. The whole sheet is dark, and the inks of the name and the proof target mix like light instead of like paint.
- The site follows the theme of the visitor's system, without scripts. In print it is always light.
- A button in the header goes through three choices: the theme of the system, dark, and light. The choice is remembered and applied before the page is painted.
- In forced colors, where the browser replaces the colors of either theme, the whole name still shows.

The stage is done when both themes pass the accessibility checks in every browser, with the contrast of every text but the name measured, and the light one looks as it did.

## Stage 8: Sheets ✅

The CV itself: one sheet for each chapter, under the cover.

- Every sheet has the same frame: its number and kind in the rail, the period, the role, the story, the tools, and a link in the bottom rail, on to the next chapter or, from the last one, back to the top. Only the texts, the illustration, the sizes of the title and of the illustration, and the scenario of the cursors differ. Every other sheet has its illustration on the left.
- The chapters are a list in one place. The numbers in the rails follow from it.
- Every illustration has a light and a dark version.
- The cursors assemble each sheet as it comes into view. New actions join the assembly module when a sheet first needs them.
- One cursor pastes the tools one by one, each as slowly as any other paste, and another pastes the slashes between them, never ahead of the first, also while it waits for a part below the window.
- The bottom rail is drawn right after the paper, and its inks are pasted one by one. Its link is drawn and typed like a button as soon as a cursor is free, and another cursor checks it a moment after its arrow shows, long enough to be seen, so the check never blends with the cursors around it.
- A cursor that checks a button or a link shows it as under the pointer.
- A frame around a part of an illustration ends where the illustration does.
- A sheet below the window stays hidden until its turn, and shows finished as soon as keyboard focus reaches it.
- One crew of cursors goes down the page. They leave a sheet when they finish it, or as soon as the window shows more of the next sheet than of theirs, as when the visitor scrolls on or the page opens further down; a sheet that only peeks into the window does not take them. The sheet they leave shows finished at once, and they fly in to the next one from where they were, so a visitor who scrolls on never waits for them.
- The chair on the Tridid sheet is drawn in pseudo-3D and turns, by a cursor and by a slider.
- A sheet of the author's own project leads to it, and to its demo, with buttons that are drawn, typed and then checked.
- The education sheet lists the degrees and the training in a panel that opens in place of the tools, built by the cursors like a button and printed open.

The stage is done when every chapter reads without JavaScript in both languages and both themes, and assembles from its own scenario.

## Stage 9: Navigation ✅

Moving between the sheets, and the interactions with them.

- The cover leads with the experience, then the author's own projects.
- Every sheet has an address of its own in both languages, which opens the page at that sheet, standing in the middle of the space under the header (or from its top, when it is taller than that space). A link hands it the focus, also a link to the address already open; Back, Forward and an address opened leave the focus where it is. The sheets live in a layout shared by the home page and the sheets, so the links of the cover, the rails and the brand move between them through the router without scrolling, and the page of each sheet renders its own title, description, addresses, picture for social networks, and structured data, once each. A link adds an entry to the history, except a link to the address already open, and scrolls to its sheet smoothly, or at once when the visitor asks for reduced motion. Links followed one right after another each keep their entry: the router takes them in turn, since it drops a step still on its way once it starts the next one. The CV, the other language, and the brand on the CV are ordinary router links.
- The last row of the profile on the cover leads to a printable CV, on its own page in both languages. The page starts empty, kept from search engines, and is filled in on the next branch.
- The language switch leads to the same page in the other language, and from a sheet to the same sheet.
- Once the page has stood still for half a second with another sheet in view, the address, the title, the metadata, and the language switch follow that sheet with an entry of its own in the history, and the page and the focus stay where they are. The half second is longer than a busy browser pauses a smooth scroll on its way, so such a pause is no stop. A stop at the sheet of the address adds nothing. A scroll the visitor cuts short, also the smooth scroll of a link, leaves the address of the sheet they stopped at: the first stop after a link takes over the entry of the link. A stop while the router is still on its way counts once it arrives, unless the page has moved on since. The browsers may let their own Back button skip the entries a page adds without a click or a key; Back in the page's history is not affected. The sheet in view is the last one whose top has passed the middle of the space under the header, and the last sheet at the bottom of the page, so a sheet opened from its address is the one in view.
- Back and Forward align the sheet of the entry in its place, smoothly, or at once for reduced motion, without reloading. The tab keeps where the visitor stopped last: how far the middle of the space under the header is down its sheet, as a share of the sheet's height, so the place holds when the window changes its size. A reload and a return from another page open the page there at once, or at the sheet of the address. Back and Forward right after a scroll leave the history as it is: a stop still to come does not take the address back to the sheet just left.
- The edition line in the middle of the header names the portfolio on the cover, and on every sheet the number of the sheet of the address, out of all of them, and its name. It follows the address, like the language switch.
- A thin bar along the middle of the header border grows with the part of the page read, in the inks of the print, and in the color of the text in forced colors.
- The menu button opens the chapters: a modal dialog that lists the cover and, under the headings of their kinds, every sheet with its number, and marks the one of the address as the current page. A link closes the dialog and leads to its sheet like the links of the rails, and a click outside the dialog, its close button, and Escape close it and hand the focus back to the button. The page stands still behind the open dialog, and without scripts the button is left out, like the theme button.
- A reading mode, switched on and off by a button above the list of the chapters, shows every sheet finished, with no cursors; links still scroll as the system asks. Until the visitor chooses, it follows the reduced motion setting of the system, also when that changes; the choice is remembered, and a script in the head sets it before the page is painted. In both modes a sheet waits hidden for its scripts, so on a reload the cover and the fallback fonts never flash before the page stands at the sheet of the address.

The stage is done when the address, the history, the title, and the focus follow every way of moving between the sheets, in both languages, and the end-to-end tests check them.

## Stage 10: CV ✅

The printable CV, on its own page in both languages.

- The page shows the CV on A4 sheets of paper, with the marks of the print, and prints them as they are, one sheet to a page. On a wide screen the sheets are 850px wide, scaled up as they are; on a narrow screen they take the width of the window.
- The first sheet shows the name beside the author's photo, in a printer's target.
- It reads the names, periods, links, education, and the tools of the projects from the texts of the sheets; what only the CV says, such as the summary, the roles, the jobs, the skills, the languages and the interests, has texts of its own.
- The contact is the e-mail, the address of the portfolio, LinkedIn and GitHub.
- A button prints it, and a link downloads its PDF, printed from the same page when the site is built. The build fails when the content no longer fits its sheets.
- It stays kept from search engines, and so does its PDF.
- Where its link is shared, it shows a picture of the head and the foot of its first sheet, taken from the page when the site is built.

The stage is done when the CV reads and prints alike in both languages and both themes, and its PDF comes with every build.

## Stage 11: Performance ✅

How fast the pages load and paint, measured on the build that is released.

- Lighthouse measures the cover, a sheet and the CV on phone and desktop, on a build made on Linux.
- The name of the cover shows from the first paint; the design cursor transforms it into place and overprints its inks from copies.
- What else slows the pages down is fixed without a change visitors would see.
- The paths of the pages are built without the navigation of next-intl, which brings its client into every page.
- The polyfills of Next.js stay, for the browsers it supports.

The stage is done when what is left to win needs a change visitors would see.

## Stage 12: Footer ✅

The closing links, under the last sheet of the home page.

- The footer shows a title with the mark of the inks, a few words on the site, the link to its source, LinkedIn and GitHub, the copyright, the swatches and the CV to download. It stays out of print.
- The cursors assemble it like a sheet, and three of them pull the inks of the mark into place.
- The footer ends the page, as far below the last sheet as the sheets are from each other, and gives the last sheet the room to stand in the middle of the window, so the room made by script is gone.

The stage is done when the footer reads, works and assembles alike in both languages and both themes.

## Stage 13: Details before the release ✅

The small things left before the first release, in one commit.

- The last sheet is named for degrees and certificates, and both education sheets are of the kind education and training.
- The place of the scrollbar is kept on every page, so the open chapters move nothing behind them.
- In forced colors, the frame of the menu button takes the ink in Firefox, and the cover actions look like the links they are.
- The shadow of the Tridid chair prints as light as it shows on screen.
- The bar of the reading progress follows the scroll without the motion features it never used.
- A not found page in the style of the sheets, in both languages.
- The licenses of the fonts go with the site.

The stage is done when nothing on this list is left and visitors see no other change.

## Stage 14: Hosting ✅

Firebase Hosting in the project `k-marszalek`, deployed from the computer.

- The site is built on Linux in Docker, where Next.js exports the files of route segments where they belong, with Node 24 and the Chromium that prints the CV.
- The branch decides where it goes: `master` to https://k-marszalek.pl/ on the site `k-marszalek`, and `deploy/<name>` to `https://<name>.k-marszalek.pl/` on the site `<name>-k-marszalek`, each built with its own address. Other branches do not deploy.
- Only a clean tree deploys, so what goes out is a commit.
- The scripts and fonts of `/_next/static` are cached for a year; the pages are checked again on every visit, so a deploy shows at once.

The stage is done when `master` is live at https://k-marszalek.pl/.

## Stage 15: Analytics

What interests visitors, measured with Google Analytics through Google Tag Manager once they agree.

- A discreet card asks on the first visit, in both languages, and goes once the visitor chooses; nothing of analytics loads until they accept. Its details say what is measured and for how long, so there is no privacy page. The footer opens it again; without JavaScript nothing is measured, so neither shows.
- Analytics reports the pages on its own, every sheet and the CV at an address of their own, with the links out and the CV downloaded. The site adds the print, and the language, theme, and reading mode chosen.
- The ID of the container comes from the environment of the build, so a build without it measures nothing.

The stage is done when the events of a visitor who accepts show in Analytics, and nothing loads for one who does not.

## Next

Direction, in this order:

- the first release, measured with Lighthouse, whose build fails without `SITE_URL`, and deploys from the GitHub repository,
- after the release, versions for single projects, each on its own branch that never merges, with its own sheet at the end.

Documentation grows with every stage.

## Ideas after the first release

They change what visitors see or do, so each waits for the decision.

- A link that skips to the content.
- Changes to the landmarks and the accessible names.
- A closing animation of the chapters dialog.
- Reduced motion of Framer Motion tied to the reading mode.
- Shorter descriptions for search engines.
- A web app manifest.
- One set of breakpoints.

## Rules

- Every step starts in this plan: set the next step under Status and add the planned change to the log of its stage. Then write the code and its tests, and commit the plan, the code, and the tests together.
- Conventional Commits, one logical change per commit.
- Every commit is green.
- Features are built on their own branches and merged with `--no-ff`.

## Log

### Stage 0: Plan

- `Add the build plan with the first stage, editor and git settings, and agent instructions with a code-quality agent.`

### Stage 1: App skeleton

- `scaffold next.js app with static export`

### Stage 2: Foundations

- `chore: add prettier with the tailwind plugin`
- `feat(design): add color and font tokens`
- `feat(i18n): add english and polish versions`
- `feat(motion): load framer motion lazily`

### Stage 3: Cover

- `chore: add tailwind checks to eslint and the editor`
- `feat(cover): add the cover sheet`
- `fix(motion): report motion features that fail to load`
- `feat(cover): assemble the cover with cursors`
- `fix(design): render text sharply`
- `feat(design): set text in geist and geist mono`
- `feat(cover): revise the bio, role and profile texts`
- `docs: close the cover stage`

### Stage 4: Assembly engine

- `refactor(assembly): assemble the cover from a scenario`
- `chore(agents): guard the assembly architecture`
- `refactor(assembly): give each action its own module`
- `test(assembly): test the scene on a small sheet`
- `test: enforce full coverage`
- `docs: close the assembly engine stage`
- `test(cover): assemble the real cover in the test`

### Stage 5: Quality gates

- `test(a11y): check every component with ax`
- `fix(a11y): name the language switch by its visible code`
- `test(e2e): test the exported site in the browser`
- `chore: run every check with one command`
- `docs: close the quality gates stage`

### Stage 6: SEO

- `feat(seo): describe both pages to search engines`
- `chore(eslint): forbid raw html`
- `fix(cover): keep the profile text inside its frame`
- `feat(design): paint the browser in the color of the desk`
- `feat(seo): picture every page for social networks`
- `test(e2e): serve the site on a single address`
- `feat(seo): list the pages for search engines`
- `docs: close the seo stage`

### Stage 7: Dark theme

- `test(e2e): measure the contrast of the cover`
- `feat(design): follow the dark theme of the system`
- `fix(cover): show the whole name in forced colors`
- `feat(header): let visitors choose the theme`
- `docs: close the dark theme stage`

### Stage 8: Sheets

- `feat(freelance): add the freelance sheet`
- `feat(freelance): assemble the freelance sheet with cursors`
- `feat(assembly): fly the cursors from sheet to sheet`
- `fix(assembly): give the cursors to the sheet the window shows most`
- `feat(nowy-styl): add the nowy-styl sheet`
- `feat(worldline): add the worldline sheet`
- `feat(tridid): add the tridid sheet`
- `feat(rdc-core): add the rdc-core sheet`
- `feat(icon): update SVG icon`
- `feat(proxima-pos): add the proxima-pos sheet`
- `feat(healook): add the healook sheet`
- `feat(workshops): add the workshops sheet`
- `feat(education): add the education sheet`
- `docs: close the sheets stage`

### Stage 9: Navigation

- `test(e2e): give the client the segment files of a windows build`
- `feat(cover): link the profile to the printable cv`
- `refactor(i18n): build every address from one path`
- `fix(header): keep the page when switching language`
- `feat(cover): lead with the experience`
- `feat(navigation): give every sheet an address of its own`
- `chore(agents): add a commit gate and the working rule`
- `docs: plan the rest of the navigation stage`
- `style(navigation): bring the navigation code in line with the code style`
- `refactor(navigation): split the scrolling to a sheet into named hooks`
- `feat(navigation): follow the sheet in view in the history`
  - Changes direction: the plan had the address follow the scroll without new entries in the history. Now a sheet in view for half a second while the page stands still adds an entry, so Back and Forward walk the sheets read, and the router moves the address, so the title and the metadata follow the sheet in view.
- `feat(header): name the sheet in the edition line`
- `chore(agents): check the change, the commit, and the branch in turn`
- `feat(header): show the part of the page read`
- `feat(header): open the chapters from the menu button`
- `fix(navigation): keep the history on back and forward after a scroll`
- `feat(navigation): switch the reading mode from the chapters`
- `docs: close the navigation stage`

### Stage 10: CV

- `feat(cv): lay out the cv on two a4 sheets and print its pdf`
- `docs: close the cv stage`

### Stage 11: Performance

- `perf(assembly): set up each sheet in a task of its own`
- `chore: run the check from a clean tree`
- `perf(i18n): build page paths without the navigation of next-intl`
- `feat(cover): show the name at first paint and overprint its inks`
- `fix(assembly): name a step that has no lines to stretch`
- `docs: close the performance stage`

### Stage 12: Footer

- `feat(footer): close the home page with a footer`
- `docs(agents): ask for named types instead of inline ones`
- `fix(head): render the head scripts without the script warning of react`
- `refactor(footer): clarify names and types after the branch review`
- `docs: close the footer stage`

### Stage 13: Details before the release

- `fix: polish the details before the release`
- `docs: close the details stage`

### Stage 14: Hosting

- `build: deploy to firebase hosting by branch`
- `chore: keep deploy branches local and describe the deployment`
- `docs: show the lighthouse scores in the readme`
- `docs: center the lighthouse report in the readme`

### Stage 15: Analytics

- `feat(analytics): measure what visitors look at once they agree`
- `refactor(analytics): type the data layer and listen with react props`
- `fix(footer): hide the cookie settings without javascript`

### Code style

- `chore(eslint): keep blank lines between statements`
- `chore(eslint): check typescript with the strict typed rules`
- `chore(eslint): check tailwind classes with the recommended rules`
- `chore(eslint): break comments at 100 characters`
- `refactor: join class lists with classnames`
- `chore(eslint): keep each class group a single-line string`
- `chore(eslint): check unit tests with the vitest rules`
- `chore(eslint): check unit tests with the testing library rules`
- `chore(eslint): check dom assertions with the jest-dom rules`
- `chore(eslint): check end-to-end tests with the playwright rules`

## Goal

A bilingual CV styled as offset printing proofs, where cursors assemble the sheets one by one as you scroll.

The site is static, readable without JavaScript, has a reading mode without animations, and works with the keyboard. Exemplary code, tests, accessibility, and performance.
