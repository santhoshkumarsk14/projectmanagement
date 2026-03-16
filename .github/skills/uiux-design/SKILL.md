---
name: uiux-design
description: "**UI/UX DESIGN SKILL** — Comprehensive UI/UX design analysis and implementation for Construction ERP. USE FOR: complete design system audit, accessibility compliance (WCAG 2.1 AA), responsive design validation (web/tablet/mobile), user flow optimization for all roles (Owner/Admin/Manager/Supervisor/Accountant/HR/Worker/Client), visual design improvements, usability assessment, industry standards compliance (Material Design 3, Nielsen's Heuristics), design token validation. Produces detailed analysis report with actionable implementation tasks. DO NOT USE FOR: backend API design, database schema design, business logic. WORKFLOW: Discovery → Analysis → Report Generation → Implementation Tasks."
applyTo: []
---

# UI/UX Design Skill — Construction ERP

## Overview

This skill performs **end-to-end UI/UX design analysis and implementation** for the Construction ERP system, ensuring world-class user experience across all roles, devices, and scenarios. It follows industry standards and produces both strategic insights and tactical implementation tasks.

## When to Invoke

Use this skill when you need to:
- **Audit the complete design system** (colors, typography, spacing, components)
- **Analyze user flows** for specific roles or features
- **Validate responsive design** across web, tablet, and mobile
- **Check accessibility compliance** (WCAG 2.1 AA minimum)
- **Improve usability** based on Nielsen's Heuristics
- **Design new features** with proper UX research and wireframing
- **Optimize existing interfaces** for better task completion
- **Ensure consistency** across the application
- **Provide implementation-ready design specifications**

## Context: Construction ERP System

### Target Users

| Role | Primary Tasks | Device Usage | Technical Proficiency |
|------|---------------|--------------|----------------------|
| **Platform Admin** | Multi-tenant management, billing | Desktop (90%), Tablet (10%) | High |
| **Owner (Strategic)** | Budget approvals, strategic decisions | Desktop (70%), Mobile (30%) | Medium |
| **Admin** | Day-to-day operations, user management | Desktop (85%), Tablet (15%) | Medium-High |
| **Manager (Delivery)** | Project management, resource allocation | Desktop (60%), Tablet (30%), Mobile (10%) | Medium |
| **Supervisor (Field Ops)** | Site attendance, task updates | Mobile (70%), Tablet (30%) | Low-Medium |
| **Accountant (Finance)** | Invoicing, payroll, reports | Desktop (95%), Tablet (5%) | Medium-High |
| **HR Manager** | Employee management, attendance audits | Desktop (80%), Tablet (20%) | Medium |
| **Worker** | Clock in/out, view payslips | Mobile (95%), Tablet (5%) | Low |
| **Client** | Project tracking, read-only access | Desktop (50%), Mobile (50%) | Low-Medium |

### Current Tech Stack

- **Frontend**: React 18 + Material-UI v5 + Vite
- **Design System**: Industrial/Utilitarian tokens (see `frontend/src/index.css`)
- **Theme**: Dark-first design (`#09090B` base)
- **Responsive Hook**: `useResponsive()` with MUI breakpoints
- **Key Components**: `GlassCard`, `AnimatedPage`, `DashboardLayout`, role-based navigation

## Workflow

### Phase 1: Discovery & Context Gathering (15-20 mins)

**Objective**: Understand the scope, gather existing design artifacts, and identify focus areas.

**Actions**:

1. **Read Design System Files**
   ```
   - frontend/src/index.css (design tokens)
   - frontend/src/theme/index.js (MUI theme)
   - frontend/src/theme/palette.js
   - frontend/src/theme/typography.js
   - frontend/src/theme/components.js
   - frontend/src/config/roleConfig.js (navigation & permissions)
   ```

2. **Review Layout & Component Structure**
   ```
   - frontend/src/layouts/DashboardLayout.jsx (main layout)
   - frontend/src/components/ui/*.jsx (UI primitives)
   - frontend/src/components/dashboards/*/*.jsx (role-specific dashboards)
   - frontend/src/hooks/useResponsive.js (responsive utilities)
   ```

3. **Identify All User Flows**
   - List all pages from `frontend/src/pages/`
   - Map role-specific routes from `roleConfig.js`
   - Identify critical user journeys (e.g., project creation, attendance marking, invoice generation)

4. **Check for Existing Issues**
   - Search for TODOs, FIXMEs in component files
   - Check for accessibility attributes (`aria-*`, `role`, `alt`)
   - Identify missing responsive behaviors

**Output**: Context summary with file inventory and initial findings.

---

### Phase 2: Comprehensive Analysis (30-40 mins)

**Objective**: Evaluate the UI/UX against industry standards and identify gaps.

#### 2.1 Design System Audit

**Checklist**:

- [ ] **Color System**
  - Sufficient contrast ratios (WCAG AA: 4.5:1 for text, 3:1 for UI components)
  - Semantic color usage (success, error, warning, info)
  - Dark mode readability
  - Color palette accessibility for colorblind users

- [ ] **Typography**
  - Readable font sizes (minimum 14px for body, 16px for body on mobile)
  - Proper hierarchy (H1-H6 with clear visual distinction)
  - Line height (1.5-1.8 for body text)
  - Font weight consistency
  - Web font loading performance

- [ ] **Spacing & Layout**
  - Consistent spacing scale (4px/8px grid)
  - Adequate white space (not cramped)
  - Proper content density for each role (data-heavy for accountant, simple for worker)
  - Responsive grid behavior

- [ ] **Components**
  - Consistent component usage across modules
  - Proper state visualization (loading, error, success, disabled)
  - Interactive feedback (hover, focus, active states)
  - Icon consistency and semantic meaning

**Tools to Reference**:
- WebAIM Contrast Checker: https://webaim.org/resources/contrastchecker/
- Material Design 3 Guidelines: https://m3.material.io/

#### 2.2 Accessibility Audit (WCAG 2.1 Level AA)

**Checklist**:

- [ ] **Perceivable**
  - All images have `alt` text
  - Color is not the sole means of conveying information
  - Text resizable up to 200% without loss of functionality
  - Sufficient contrast for all text and UI elements

- [ ] **Operable**
  - All functionality available via keyboard
  - Logical tab order
  - No keyboard traps
  - Skip-to-content links for long navigation menus
  - Focus indicators visible and high-contrast

- [ ] **Understandable**
  - Clear, consistent navigation
  - Form labels present and associated with inputs
  - Error messages clear and actionable
  - Language attribute set on HTML element

- [ ] **Robust**
  - Valid semantic HTML
  - ARIA landmarks used correctly (`role="main"`, `role="navigation"`, etc.)
  - Form inputs have associated labels
  - Dynamic content changes announced to screen readers

**Testing Method**:
1. Navigate entire app using only keyboard (Tab, Shift+Tab, Enter, Space)
2. Use browser DevTools Lighthouse Accessibility audit
3. Test with screen reader (NVDA for Windows, VoiceOver for Mac)

#### 2.3 Responsive Design Validation

**Breakpoints to Test**:

| Device | Viewport | Critical Scenarios |
|--------|----------|-------------------|
| **Mobile** | 320px - 599px | Worker clock-in, Supervisor attendance, Owner budget approval |
| **Tablet** | 600px - 959px | Manager project view, Admin user management |
| **Desktop** | 960px - 1279px | Accountant reports, Admin dashboard |
| **Large Desktop** | 1280px+ | Multi-panel layouts, data tables |

**Validation Checklist**:

- [ ] Navigation adapts (hamburger menu on mobile, sidebar on desktop)
- [ ] Data tables become scrollable or cards on mobile
- [ ] Forms stack vertically on mobile
- [ ] Touch targets ≥44x44px on mobile (WCAG 2.5.5)
- [ ] Images scale appropriately
- [ ] No horizontal scrolling (except intentional overflows)
- [ ] Font sizes adjust for readability

**Testing Method**:
1. Use browser DevTools responsive mode
2. Test on real devices if available
3. Check landscape and portrait orientations

#### 2.4 Usability Heuristics (Nielsen's 10 Principles)

Evaluate each principle with examples:

1. **Visibility of System Status**
   - Are loading states clear?
   - Do users know where they are in the app? (breadcrumbs, active nav item)
   - Are background processes communicated?

2. **Match Between System and Real World**
   - Does terminology match construction industry language?
   - Are icons intuitive for low-tech users (workers)?

3. **User Control and Freedom**
   - Can users undo actions?
   - Are there clear exit paths from multi-step flows?

4. **Consistency and Standards**
   - Are similar actions handled similarly?
   - Does the app follow Material Design conventions?

5. **Error Prevention**
   - Are destructive actions confirmed?
   - Do forms validate before submission?

6. **Recognition Rather Than Recall**
   - Are options visible vs. requiring memorization?
   - Are previous entries auto-filled where appropriate?

7. **Flexibility and Efficiency**
   - Are there shortcuts for power users (keyboard shortcuts)?
   - Can users customize views (table columns, dashboard widgets)?

8. **Aesthetic and Minimalist Design**
   - Is every element necessary?
   - Is information density appropriate for each role?

9. **Error Recovery**
   - Are error messages clear and actionable?
   - Do errors suggest solutions?

10. **Help and Documentation**
    - Is contextual help available?
    - Are tooltips provided for complex features?

#### 2.5 Role-Specific Workflow Analysis

For **each role**, analyze:

1. **Primary Use Cases**
   - List 3-5 most frequent tasks
   - Map the current user journey (steps, screens, interactions)
   - Identify pain points and friction

2. **Information Architecture**
   - Is navigation logical for this role's mental model?
   - Are related features grouped together?
   - Is search/filter functionality adequate?

3. **Data Visualization**
   - Are dashboards showing the right KPIs?
   - Are charts/graphs appropriate for the data?
   - Can users drill down for more detail?

4. **Mobile Experience** (especially for Supervisor & Worker)
   - Are gestures intuitive (swipe, pinch, long-press)?
   - Is thumb reach considered for primary actions?
   - Does the app work offline or with poor connectivity?

**Example: Supervisor Role**
- **Primary Tasks**: Mark attendance, view daily tasks, report issues
- **Current Journey**: Login → Navigate to attendance → Select project → Mark workers → Submit
- **Pain Points**: 
  - Too many clicks to mark attendance
  - No bulk selection for common crews
  - No GPS verification for site location
- **Recommendations**:
  - Add quick-action FAB for "Mark Attendance"
  - Implement crew templates for bulk selection
  - Integrate GPS check with visual map confirmation

#### 2.6 Performance & Loading States

**Checklist**:

- [ ] Skeleton loaders for content placeholders
- [ ] Optimistic UI updates (instant feedback, background sync)
- [ ] Lazy loading for images and heavy components
- [ ] Virtualized lists for large datasets
- [ ] Loading indicators for all async operations
- [ ] Graceful degradation for failed requests

---

### Phase 3: Report Generation (10-15 mins)

**Objective**: Compile findings into a structured, actionable report.

**Report Structure**:

```markdown
# UI/UX Design Analysis Report
## Construction ERP — [Date]

---

## Executive Summary

**Overall Score**: [X/100]
- Design System: [X/25]
- Accessibility: [X/25]
- Responsive Design: [X/25]
- Usability: [X/25]

**Key Strengths**:
- [Strength 1]
- [Strength 2]

**Critical Issues**:
- [Issue 1 with severity rating]
- [Issue 2 with severity rating]

**Recommended Priority**:
1. [High-priority item]
2. [High-priority item]
3. [Medium-priority item]

---

## 1. Design System Audit

### 1.1 Color System
[Findings with specific examples and WCAG contrast ratios]

### 1.2 Typography
[Findings with font size/weight inconsistencies]

### 1.3 Spacing & Layout
[Findings with spacing issues]

### 1.4 Components
[Findings with component inconsistencies]

---

## 2. Accessibility Audit (WCAG 2.1 AA)

### 2.1 Perceivable
[Test results with failing elements]

### 2.2 Operable
[Keyboard navigation issues]

### 2.3 Understandable
[Navigation and form issues]

### 2.4 Robust
[Semantic HTML and ARIA issues]

**Accessibility Score**: [X/100]
**Critical Violations**: [Count]

---

## 3. Responsive Design Validation

### 3.1 Mobile (320px - 599px)
[Issues found with specific components]

### 3.2 Tablet (600px - 959px)
[Issues found with specific components]

### 3.3 Desktop (960px+)
[Issues found with specific components]

---

## 4. Usability Analysis

### 4.1 Nielsen's Heuristics
[Evaluation of each principle with examples]

### 4.2 Role-Specific Findings

#### Platform Admin
- **Strengths**: [...]
- **Issues**: [...]
- **Recommendations**: [...]

#### Owner (Strategic)
- [...]

#### Admin
- [...]

#### Manager (Delivery)
- [...]

#### Supervisor (Field Ops)
- [...]

#### Accountant (Finance)
- [...]

#### HR Manager
- [...]

#### Worker
- [...]

#### Client
- [...]

---

## 5. Performance & Loading States

[Findings with specific slow-loading components]

---

## 6. Industry Standards Compliance

### 6.1 Material Design 3
[Adherence to MD3 principles]

### 6.2 Construction Industry Best Practices
[Domain-specific UX patterns]

---

## 7. Competitive Analysis

[If relevant, compare with similar construction ERP tools:
- Procore
- Buildertrend
- CoConstruct
]

---

## 8. Priority Matrix

| Issue | Severity | Impact | Effort | Priority |
|-------|----------|--------|--------|----------|
| [Issue 1] | High | High | Low | P0 |
| [Issue 2] | High | Medium | Medium | P1 |
| [...] | [...] | [...] | [...] | [...] |

**Severity**: Critical / High / Medium / Low
**Impact**: High / Medium / Low
**Effort**: Low (< 1 day) / Medium (1-3 days) / High (> 3 days)
**Priority**: P0 (immediate) / P1 (this sprint) / P2 (next sprint) / P3 (backlog)

---

## 9. Recommendations Summary

### Quick Wins (< 1 day)
1. [Recommendation 1]
2. [Recommendation 2]

### Short-Term (1-3 days)
1. [Recommendation 1]
2. [Recommendation 2]

### Long-Term (1-2 weeks)
1. [Recommendation 1]
2. [Recommendation 2]

---

## 10. Next Steps

1. **Immediate Actions**: [...]
2. **Design System Updates**: [...]
3. **User Testing**: [...]
4. **Iteration Plan**: [...]
```

---

### Phase 4: Implementation Task Generation (10-15 mins)

**Objective**: Create specific, actionable tasks with code examples.

For each identified issue, generate:

#### Task Template

```markdown
### Task: [Clear, actionable title]

**Priority**: P0 / P1 / P2 / P3
**Type**: Design System / Accessibility / Responsive / Usability / Performance
**Role Impact**: [Which roles are affected]
**Estimated Effort**: [Low / Medium / High]

**Problem Statement**:
[Clear description of the issue with user impact]

**Current State**:
[Screenshot or code snippet showing the problem]

**Desired Outcome**:
[Description of the fixed state]

**Implementation Details**:

**File(s) to Modify**:
- `frontend/src/[path/to/file.jsx]`

**Code Changes**:

```jsx
// BEFORE
[Current problematic code]

// AFTER
[Fixed code with comments explaining changes]
```

**Design Tokens to Add/Modify** (if applicable):
```css
/* frontend/src/index.css */
--new-token: value;
```

**Testing Checklist**:
- [ ] Visual regression test
- [ ] Keyboard navigation test
- [ ] Screen reader test
- [ ] Mobile responsive test
- [ ] Cross-browser test (Chrome, Firefox, Safari)

**Acceptance Criteria**:
- [ ] [Criterion 1]
- [ ] [Criterion 2]
- [ ] [Criterion 3]

**Related Tasks**: [Link to dependent or related tasks]

**References**:
- [WCAG guideline or Material Design principle]
```

#### Example Task

```markdown
### Task: Improve Contrast Ratio for Secondary Action Buttons

**Priority**: P1
**Type**: Accessibility
**Role Impact**: All roles
**Estimated Effort**: Low

**Problem Statement**:
Secondary action buttons (e.g., "Cancel", "Back") currently have insufficient contrast against the dark background, failing WCAG AA standards. Users with visual impairments may struggle to see these buttons.

**Current State**:
```css
/* frontend/src/theme/components.js */
MuiButton: {
  styleOverrides: {
    outlined: {
      color: '#71717A', // Zinc 500 - FAILS contrast check
      borderColor: '#3F3F46',
    }
  }
}
```
**Contrast Ratio**: 2.8:1 (needs 4.5:1 for text)

**Desired Outcome**:
Secondary buttons pass WCAG AA with at least 4.5:1 contrast ratio while maintaining the industrial aesthetic.

**Implementation Details**:

**File(s) to Modify**:
- `frontend/src/theme/components.js`
- `frontend/src/index.css` (if adding new token)

**Code Changes**:

```jsx
// frontend/src/theme/components.js

// BEFORE
MuiButton: {
  styleOverrides: {
    outlined: {
      color: '#71717A', // Zinc 500
      borderColor: '#3F3F46', // Zinc 700
      '&:hover': {
        backgroundColor: '#27272A',
        borderColor: '#52525B',
      }
    }
  }
}

// AFTER
MuiButton: {
  styleOverrides: {
    outlined: {
      color: '#A1A1AA', // Zinc 400 - Passes contrast at 4.6:1
      borderColor: '#52525B', // Zinc 600
      '&:hover': {
        backgroundColor: '#27272A',
        borderColor: '#71717A',
        color: '#D4D4D8', // Zinc 300 for extra emphasis
      },
      '&:focus-visible': {
        outline: '2px solid var(--color-primary)',
        outlineOffset: '2px',
      }
    }
  }
}
```

**Testing Checklist**:
- [ ] Verify contrast ratio with WebAIM checker
- [ ] Test focus indicator visibility
- [ ] Check hover state on dark and light backgrounds
- [ ] Test with screen reader (button announced correctly)
- [ ] Verify across all button instances (Admin, Manager, Worker dashboards)

**Acceptance Criteria**:
- [ ] Contrast ratio ≥ 4.5:1 for default state
- [ ] Contrast ratio ≥ 4.5:1 for hover state
- [ ] Focus indicator visible and has ≥ 3:1 contrast
- [ ] No visual regression on other button variants

**Related Tasks**: None

**References**:
- WCAG 2.1 Success Criterion 1.4.3: Contrast (Minimum)
- WebAIM: https://webaim.org/resources/contrastchecker/
```

---

## Best Practices

### During Analysis

1. **Be Specific**: Don't say "improve accessibility" — say "add `aria-label` to search button on line 45 of DashboardLayout.jsx"

2. **Provide Evidence**: Include:
   - Lighthouse scores
   - Contrast ratios with actual hex values
   - Screenshot comparisons (current vs. recommended)
   - User quotes if available

3. **Consider Context**: A data-heavy accountant dashboard may need different information density than a worker's simple mobile view

4. **Balance Aesthetics and Function**: The industrial design is a brand choice — maintain it while improving usability

5. **Think Mobile-First**: Especially for Supervisor and Worker roles

### During Task Generation

1. **Atomic Tasks**: Each task should be completable in one sitting (< 4 hours)

2. **Clear Dependencies**: Mark which tasks must be done in sequence

3. **Include Examples**: Provide actual code snippets, not pseudo-code

4. **Reference Files**: Use absolute paths from workspace root

5. **Measure Success**: Every task needs quantifiable acceptance criteria

---

## Tools & Resources

### UI/UX Analysis Tools
- **Lighthouse** (Chrome DevTools): Performance, Accessibility, Best Practices
- **axe DevTools**: Accessibility testing
- **WebAIM Contrast Checker**: Color contrast validation
- **Responsive Design Checker**: Test multiple device sizes

### Design Inspiration
- **Material Design 3**: https://m3.material.io/
- **Procore**: Construction industry leader
- **Buildertrend**: Mobile-first construction management

### Accessibility Resources
- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **A11y Project**: https://www.a11yproject.com/
- **WebAIM**: https://webaim.org/

### Usability Frameworks
- **Nielsen Norman Group**: https://www.nngroup.com/
- **Laws of UX**: https://lawsofux.com/

---

## Output Format

The skill MUST produce TWO artifacts:

### 1. Analysis Report
A comprehensive markdown document following the report structure in Phase 3.

**File**: `frontend/docs/uiux-analysis-report-[DATE].md`

### 2. Implementation Tasks
Individual task files OR a single tasks document with all tasks.

**Option A — Individual Files** (recommended for large audits):
```
frontend/docs/uiux-tasks/
  ├── P0-contrast-fix-buttons.md
  ├── P0-keyboard-navigation-forms.md
  ├── P1-mobile-responsive-tables.md
  ├── P1-aria-labels-dashboard.md
  └── P2-data-visualization-improvements.md
```

**Option B — Single File**:
```
frontend/docs/uiux-implementation-tasks-[DATE].md
```

---

## Example Prompts to Invoke This Skill

1. **Full Audit**:
   > "Use the uiux-design skill to perform a complete UI/UX audit of the Construction ERP with focus on the Manager role's mobile experience."

2. **Targeted Analysis**:
   > "Run the uiux-design skill to check accessibility compliance on all form components in the Admin module."

3. **Role-Specific**:
   > "Apply the uiux-design skill to optimize the Worker's attendance flow for mobile devices."

4. **Feature Design**:
   > "Use the uiux-design skill to design the new Budget Approval workflow for the Owner role with full responsive specifications."

---

## Customization

You can customize this skill by:

1. **Adding Industry Benchmarks**: Include specific construction ERP competitors for comparative analysis

2. **Creating Role Personas**: Develop detailed user personas with photos, quotes, and scenarios

3. **Building a Design System Library**: Export Figma/Sketch components that match your theme

4. **Automating Reports**: Integrate Lighthouse CI for continuous accessibility monitoring

---

## Maintenance

**Update this skill when**:
- New roles are added to `roleConfig.js`
- Design tokens change in `frontend/src/index.css`
- New UI component patterns are established
- Accessibility standards evolve (e.g., WCAG 3.0)
- User feedback reveals consistent pain points

---

## Success Metrics

Track these KPIs after implementing recommendations:

- **Accessibility**: Lighthouse accessibility score → target 95+
- **Performance**: First Contentful Paint → target < 1.5s
- **Usability**: Task completion rate → target 90%+
- **Mobile Adoption**: % of Supervisors/Workers using mobile → track increase
- **Error Rate**: Form submission errors → target < 5%
- **User Satisfaction**: NPS or CSAT score → track improvement

---

**Version**: 1.0.0
**Last Updated**: March 8, 2026
**Maintained By**: UI/UX Team
