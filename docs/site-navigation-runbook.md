# Site Navigation Runbook

How the navigation works on the RedVector page and the Threat Report page, and how to reuse it on other projects.

Reference files:
- `redvector/index.html` (source of the navigation, scripts and styles)
- `redvector/report-2026/index.html` (reuses the floating side navigation)

---

## 1. What the navigation contains

There are three navigation components. Each is independent, so you can use any one on its own.

| Component | Where it appears | Purpose |
|---|---|---|
| Top navigation (`header#top`) | Every page, sticky at the top | Main menu, scroll progress bar, active-section highlight, Book a Session button |
| Mobile menu (`#mobileMenu`) | Screens 1180px and narrower, behind the menu button | Mirror of the top menu, opened by the menu button |
| Floating side navigation (`nav#sidenav`) | Screens wider than 1180px, after scrolling 520px | Section tracker with hover labels, progress fill and back-to-top |

### Current menu order

Top menu (desktop):
1. Platform (`#platform`)
2. Solutions (`#solutions`)
3. Offensive AI (`#services`)
4. Ethical Hacking (`#practice`)
5. COE Practice (`#coe`)
6. Pen Testing (`#pentest`)
7. Architecture (`#architecture`), hidden below 1360px
8. Threat Report (`report-2026/`), with a NEW badge

Side navigation:
Platform, Solutions, Offensive AI, Ethical Hacking, COE Practice, Pen Testing, Architecture, Resources (`#resources`), then the Threat Report button.

Resources is in the side navigation and the footer only. It isn't in the top menu.

Mobile menu: Platform, Solutions, Offensive AI, Ethical Hacking, COE Practice, Pen Testing, Architecture, Threat Report.

---

## 2. Rules to keep the three menus in sync

1. **Every top-menu item must also be in the mobile menu.** Add it to both lists in the same change.
2. **The side navigation should list every top-menu item.** Resources is the one deliberate exception.
3. **Every link target must exist as an `id` on the page.** A missing id means the link does nothing and the active highlight never lights up.
4. **Labels must match across menus.** When you rename a menu item, update all three lists.
5. **Only the top menu's Architecture item gets the `nav-opt` class.** That class is what hides it below 1360px.

---

## 3. Markup

### 3.1 Top menu

```html
<header class="nav" id="top">
  <div class="wrap nav-inner">
    <a class="logo" href="#top">…logo…</a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="#platform">Platform</a></li>
        <li><a href="#solutions">Solutions</a></li>
        <li><a href="#services">Offensive AI</a></li>
        <li><a href="#practice">Ethical Hacking</a></li>
        <li><a href="#coe">COE Practice</a></li>
        <li><a href="#pentest">Pen Testing</a></li>
        <li class="nav-opt"><a href="#architecture">Architecture</a></li>
        <li><a href="report-2026/">Threat Report<span class="new">NEW</span></a></li>
      </ul>
    </nav>
    <div class="nav-cta">
      <a class="btn btn-red" href="#demo">Book a Session</a>
      <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">…</button>
    </div>
  </div>
  <div class="nav-progress" aria-hidden="true"><i id="navBar"></i></div>
  <div class="mobile-menu" id="mobileMenu">
    <a href="#platform">Platform</a>
    <!-- same items as the desktop menu, in the same order -->
    <a href="report-2026/">Threat Report</a>
  </div>
</header>
```

### 3.2 Floating side navigation

```html
<nav class="sidenav" id="sidenav" aria-label="Section navigation">
  <div class="sidenav-panel">
    <div class="sidenav-track" aria-hidden="true"><div class="sidenav-fill" id="sideFill"></div></div>
    <a href="#platform" data-sec="platform"><span class="lbl">Platform</span><span class="dot" aria-hidden="true"></span></a>
    <a href="#solutions" data-sec="solutions"><span class="lbl">Solutions</span><span class="dot" aria-hidden="true"></span></a>
    <!-- one line per section; data-sec must equal the target id -->
    <div class="sidenav-cta">
      <a href="report-2026/"><span class="dot" aria-hidden="true"></span><span class="lbl">Threat Report</span><svg>…</svg></a>
    </div>
    <button class="sidenav-top" id="sideTop" aria-label="Back to top">…</button>
  </div>
</nav>
```

Each side-nav link needs `data-sec` set to the target section id. The scroll tracker reads that attribute.

### 3.3 Cross-page version (used on the Threat Report page)

When the menu links to sections on another page, drop `data-sec` and point links at the other page:

```html
<a href="../#platform"><span class="lbl">Platform</span><span class="dot" aria-hidden="true"></span></a>
<a href="./" class="on" aria-current="page"><span class="dot" aria-hidden="true"></span><span class="lbl">Threat Report</span>…</a>
```

The current page's item gets `class="on"` and `aria-current="page"`. The side navigation on that page is always visible (`class="sidenav show"`), since the page has no scroll tracker.

---

## 4. Behaviour

### 4.1 Top navigation scripts
- Adds `.scrolled` to the header after 24px of scroll. This shrinks the bar and adds a background and shadow.
- Sets the progress bar width to the scroll position as a percentage of the page.
- Adds `.on` to the top-menu link for the section that is at least 35% down the viewport.
- Runs on scroll (throttled with `requestAnimationFrame`) and on resize.

### 4.2 Side navigation scripts
- Adds `.show` after 520px of scroll.
- Marks the current section's link with `.on` and fills the progress line in proportion to the section's position in the list.
- Marks the last link active when the page is scrolled to the bottom.
- Clicking a link scrolls smoothly to its section. The `#sideTop` button scrolls to the top.

### 4.3 Breakpoints

| Width | Top menu | Mobile menu | Side nav | Architecture (top) |
|---|---|---|---|---|
| Above 1360px | Shown | Hidden | Shown after 520px | Shown |
| 1181px to 1360px | Shown | Hidden | Shown after 520px | Hidden |
| 1180px and below | Hidden | Via menu button | Hidden | Hidden |

### 4.4 Motion and accessibility
- Under `prefers-reduced-motion`, transitions, animations and smooth scrolling are turned off.
- Use `aria-label` on each `<nav>` so screen readers can tell them apart.
- The current section's link should also be visibly highlighted, not only by colour.

---

## 5. Installing on a new project

1. Copy the **CSS** blocks for the top nav, the side navigation and the top-nav layout fix from `redvector/index.html` into your stylesheet, after your base styles. Look for these comments:
   - `/* ============ RICH TOP NAVIGATION ============ */`
   - `/* ============ TOP NAV LAYOUT FIX ============ */`
   - `/* ============ SIDE NAVIGATION ============ */`
2. Copy the **top menu**, the **mobile menu** and the **side navigation** markup. Edit the labels and links for the new site.
3. Copy the two scripts from the bottom of the page: the top-nav script (`#top`) and the side-nav script (`#sidenav`).
4. Check that each section you link to has a matching `id`.
5. Check the CSS variables used by the navigation exist in your site: `--bg`, `--surface`, `--surface-2`, `--border`, `--border-2`, `--red`, `--red-hi`, `--red-soft`, `--white`, `--slate`, `--mute`, `--mono`.
6. Test at widths of 1440px, 1300px, 1024px and 390px, then scroll the page to check the highlight and progress line.

---

## 6. Checklist for changes

- [ ] Top menu, mobile menu and side navigation all list the new item
- [ ] Each link target has a matching `id`
- [ ] `data-sec` matches the target `id` in the side navigation
- [ ] Architecture is the only top-menu item with `nav-opt`
- [ ] Labels match across all three menus
- [ ] Checked at 1440px, 1300px, 1024px and 390px
- [ ] Tested with reduced motion turned on

---

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Menu items wrap onto two lines | Too many items for the width | Keep `white-space: nowrap` on links, or hide an item with `nav-opt` below a wider breakpoint |
| The logo overlaps the menu | Logo or menu has no `flex-shrink` rule | Keep `flex-shrink: 0` on the logo and the button group |
| A link does nothing | Target `id` is missing | Add the `id` to the section |
| Active highlight never lights up | `data-sec` or `href` doesn't match the section id | Make them match exactly |
| Side nav doesn't appear | Scroll is under 520px, or screen is 1180px or narrower | Scroll down, or use the mobile menu |
| Side nav shows on a phone | Responsive rule missing | Keep `@media (max-width:1180px){.sidenav{display:none}}` |
| Top menu missing on a tablet | The 1180px cutoff hides it | Adjust the breakpoint if tablets need the top menu |
| Mobile menu lacks an item | Item added to desktop only | Add it to `#mobileMenu` |
