# Design Guidelines: Enterprise Business Proposal Generator

## Design Approach: Design System (Productivity Focus)
**Primary References**: Linear (modern productivity UX), Notion (document creation), Stripe (enterprise credibility)

**Core Principles**: 
- Professional minimalism prioritizing clarity and efficiency
- Information density without clutter
- Trust-building through polish and consistency
- Seamless workflow with minimal friction

---

## Color Palette

**Light Mode:**
- Background: 0 0% 100% (pure white)
- Surface: 240 5% 96% (subtle gray)
- Border: 240 6% 90%
- Text Primary: 240 10% 4%
- Text Secondary: 240 5% 45%
- Primary: 221 83% 53% (confident blue)
- Primary Hover: 221 83% 48%
- Success: 142 76% 36%
- Warning: 38 92% 50%

**Dark Mode:**
- Background: 240 10% 4%
- Surface: 240 6% 10%
- Border: 240 4% 16%
- Text Primary: 0 0% 98%
- Text Secondary: 240 5% 65%
- Primary: 221 83% 53%
- Primary Hover: 221 83% 58%

---

## Typography

**Font Families:**
- Interface: Inter (Google Fonts) - 400, 500, 600, 700
- Document/Content: Georgia or system serif for proposal previews

**Type Scale:**
- Hero/Display: text-5xl font-semibold (48px)
- Page Headers: text-3xl font-semibold (30px)
- Section Headers: text-xl font-semibold (20px)
- Body: text-base font-normal (16px)
- Small/Meta: text-sm (14px)
- Micro: text-xs (12px)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Tight elements: p-2, gap-2
- Standard spacing: p-4, gap-4, m-8
- Section spacing: py-12, py-16, py-20

**Container Strategy:**
- App Shell: Full-width with sidebar (w-64) + main content area
- Content Max-Width: max-w-6xl for dashboards, max-w-4xl for forms/documents
- Two-column layouts: 60/40 split for editor/preview modes

---

## Component Library

**Navigation:**
- Top Bar: Fixed header (h-14) with logo, user menu, notifications
- Sidebar: Fixed left nav (w-64) with dashboard, templates, proposals, settings
- Breadcrumbs: For deep navigation within proposal editing

**Dashboard:**
- Stats Cards: Grid of 3-4 KPI cards (proposals created, in progress, sent, accepted)
- Proposal List: Table view with columns: title, status, client, date, actions
- Quick Actions: Prominent "New Proposal" CTA button

**Proposal Builder:**
- Three-pane editor: Sidebar (sections/outline) + Main Editor + Live Preview toggle
- Section Cards: Collapsible cards for Executive Summary, Problem Statement, Solution, Market Analysis, Pricing, Timeline
- Rich Text Toolbar: Floating toolbar with formatting options (bold, italic, lists, headings)
- AI Generation Panel: Slide-out drawer with prompts and generation options

**Forms & Inputs:**
- Input Fields: h-10, rounded-md, border with focus:ring-2 ring-primary/20
- Text Areas: min-h-32 for descriptions
- Select Dropdowns: Native with custom styling
- File Upload: Drag-and-drop zone with preview
- Dark mode: Input backgrounds at surface color with proper contrast

**Templates:**
- Template Cards: Grid layout (grid-cols-3) showing preview thumbnail, title, description, "Use Template" button
- Categories: Tabs or pills for SaaS, Consulting, Product-Based, Custom

**Buttons:**
- Primary: Solid background, medium font-weight
- Secondary: Outline variant with border
- Ghost: Minimal for tertiary actions
- Sizes: h-9 (small), h-10 (default), h-11 (large)

**Modals & Overlays:**
- Modal: Centered overlay with backdrop blur
- Slide-overs: Right-side panel for settings/options
- Toasts: Top-right notifications for actions

---

## Images

**Login/SSO Page:**
- Abstract geometric pattern or subtle gradient background
- Minimal, non-distracting

**Dashboard:**
- No hero image needed (utility-focused)
- Optional: Empty state illustration when no proposals exist

**Templates Page:**
- Thumbnail previews of each proposal template (generated or placeholder)
- Professional document mockups showing layout

**No large hero images** - This is an application, not a marketing site. Focus on functional clarity.

---

## Animations

**Minimal Motion:**
- Page transitions: 200ms fade
- Hover states: 150ms subtle lift on cards
- Loading states: Skeleton loaders, not spinners
- NO scroll-triggered animations
- NO decorative animations

---

## Enterprise Security Visual Indicators

- SSL Lock icon in header
- "Enterprise" badge on features
- Security settings section with toggle switches
- Audit log table with timestamps
- Two-factor authentication setup flow with QR code

---

## Key Screens Layout

**1. Login/SSO**: Centered card (max-w-md) with SSO buttons stacked, minimal branding
**2. Dashboard**: Sidebar + stats grid + proposal table
**3. New Proposal**: Multi-step form or single-page with sections
**4. Editor**: Three-pane with collapsible sections
**5. Preview/Export**: Full-width preview with PDF download CTA
**6. Templates**: Grid of 9-12 template cards with filtering
**7. Settings**: Two-column (nav + content) for account, security, billing