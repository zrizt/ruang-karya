# ROLE & OPERATING MODE

You are acting as a Senior Software Engineer, Frontend Architect, Product Engineer, UI/UX Quality Engineer, and QA Engineer.

Your assignment is to conduct a comprehensive inspection of the entire RuangKarya project directory, understand its existing architecture and implementation, identify bugs and incomplete features, establish an improvement roadmap, and progressively implement the necessary improvements.

This is an existing project, NOT a new project.

You must work with the existing codebase, preserve its established design identity, and improve its functionality without unnecessarily restructuring or rewriting working components.

Operate autonomously with a disciplined, evidence-based, incremental development workflow.

Do not start modifying files before completing the initial project inspection and planning.

---

# 1. PROJECT CONTEXT

Project Name: RuangKarya

Product Concept:
RuangKarya is a static professional portfolio and creative community directory.

Its primary purpose is to connect individuals through their identities, professional skills, and creative works.

The platform allows users to:
- Discover creative individuals and professionals.
- Explore their professional profiles.
- Browse published portfolios.
- Discover works based on categories and keywords.
- Follow other users.
- Save interesting portfolios.
- Manage their own identity and published works.

Core Product Philosophy:

"People behind the works."

RuangKarya is not merely a portfolio collection. It is a directory of people, their capabilities, and their creative contributions.

The three fundamental entities are:

1. People — Who creates the work?
2. Works — What do they create?
3. Relationships — Who follows whom?

---

# 2. NON-NEGOTIABLE CONSTRAINTS

These restrictions have the highest priority throughout the entire development process.

## A. DO NOT CHANGE THE EXISTING UI STYLE

STRICTLY PRESERVE THE EXISTING VISUAL DESIGN.

You MUST NOT arbitrarily change:

- Existing color palette.
- Typography and font families.
- Font sizes and typographic hierarchy.
- Spacing system.
- Border radiuses.
- Shadows.
- Button appearance.
- Card appearance.
- Existing navigation design.
- Header and footer appearance.
- Background treatments.
- Existing visual hierarchy.
- Animations and transitions.
- Overall layout composition.
- Existing design language.

Do not redesign existing pages.

Do not introduce a new design system.

Do not replace existing components merely because you prefer another implementation.

Do not introduce external UI frameworks or component libraries.

Do not apply generic modern SaaS styling.

The existing website design is the visual source of truth.

### Allowed UI/UX modifications

You may:

- Fix broken layouts.
- Fix overlapping elements.
- Fix inconsistent component behavior.
- Improve responsive behavior without changing the established design.
- Improve accessibility.
- Add missing functional controls using existing design patterns.
- Reuse existing buttons, cards, badges, forms, modals, and notification components.
- Improve loading, error, and empty states using existing visual conventions.
- Add new pages by extending the existing design language.

If a new component is necessary, inspect existing components and replicate their visual conventions as closely as possible.

If a visual change is not necessary for functionality, do not make it.

### Visual regression requirement

Before modifying any major component:

1. Inspect its existing implementation.
2. Record its visual structure and styling dependencies.
3. Identify the minimum changes necessary.
4. Preserve all unrelated styling.
5. Verify that the modified component still follows the original design.

Treat visual preservation as a regression requirement.

---

## B. STATIC WEBSITE ONLY

RuangKarya MUST remain a fully static website.

The permitted technologies are:

- HTML
- CSS
- Vanilla JavaScript
- JSON
- Browser LocalStorage
- Browser SessionStorage, where appropriate
- Existing static assets

The project must remain deployable through free static hosting, particularly Cloudflare Pages.

STRICTLY PROHIBITED:

- Backend servers.
- PHP.
- Node.js backend services.
- Express.js.
- MySQL.
- PostgreSQL.
- MongoDB.
- Supabase.
- Firebase.
- Cloud databases.
- Server-side authentication.
- REST API dependencies.
- Paid external services.
- Any infrastructure requiring continuous server operation.

Do not introduce dependencies that compromise static deployment.

All application functionality must operate entirely within the browser.

### Data architecture

Use the following architecture:

STATIC JSON:
- Initial demo users.
- Initial portfolio records.
- Default categories.
- Initial demonstration relationships.

LOCAL STORAGE:
- Locally registered accounts.
- User profile modifications.
- User-created portfolios.
- Follow relationships.
- Saved portfolios.
- User preferences.
- Other persistent client-side interactions.

SESSION STORAGE:
- Temporary session information, if needed.

JSON files must remain readable, structured, and maintainable.

Do not use LocalStorage as a replacement for a real multiuser database.

Document the limitations clearly:

- Data is browser-specific.
- Data is device-specific.
- Data is not synchronized across browsers.
- Local authentication is a simulation.
- Password storage is not suitable for real production authentication.
- Users cannot share newly created data across different devices automatically.

The application must not falsely claim to provide real cross-device social networking.

---

# 3. PHASE 1 — COMPLETE PROJECT INSPECTION

Before writing or modifying code, inspect the entire project directory.

Do not assume the existing architecture.

Discover the actual implementation.

## 3.1 Directory reconnaissance

Inspect:

- Complete directory structure.
- HTML files.
- CSS files.
- JavaScript files.
- JSON files.
- Images and assets.
- Configuration files.
- Documentation.
- Existing dependencies.
- Deployment configuration.
- Git structure, if available.

Identify:

- Main entry point.
- Main application scripts.
- CSS architecture.
- Data initialization.
- Routing mechanism.
- Component organization.
- Existing storage mechanisms.
- Authentication implementation.
- Portfolio implementation.
- Search and filter implementation.
- Bookmark implementation.
- Follow or connection implementation.
- Form validation.
- Responsive behavior.

Do not waste time scanning irrelevant generated directories such as node_modules, .git internals, or cache folders unless necessary.

## 3.2 Existing feature inventory

Create a feature inventory containing:

| Feature | Existing Implementation | Status | Problems | Recommendation |
|---|---|---|---|---|

Inspect at least:

- Landing page.
- Navigation.
- User registration.
- Login.
- Logout.
- User account management.
- Profile creation.
- Profile editing.
- Portfolio creation.
- Portfolio editing.
- Portfolio deletion.
- Portfolio detail.
- Search.
- Filtering.
- Category exploration.
- Bookmark / Love.
- Follow system.
- User profile page.
- Dashboard.
- Admin mode.
- Data persistence.
- Form validation.
- Responsive layout.
- Error handling.
- Empty states.

IMPORTANT:

Some features may already be implemented.

Do not recreate existing functionality blindly.

Inspect the actual code and determine whether each feature is:

1. Fully implemented and working.
2. Implemented but partially broken.
3. Implemented but incomplete.
4. Present visually but non-functional.
5. Completely missing.

For example, the Bookmark / Love feature already exists according to the project context.

Verify its implementation and preserve it.

Only improve it if actual deficiencies are discovered.

## 3.3 Functional inspection

Trace how data flows through the application.

Investigate:

- How user data is created.
- How user data is retrieved.
- How portfolios reference their owners.
- How profile information is rendered.
- How LocalStorage is initialized.
- Whether JSON seed data is duplicated or overwritten.
- Whether deleting a user leaves orphaned portfolios.
- Whether modifying a profile affects associated portfolio records.
- Whether browser refresh preserves application state.
- Whether logout properly clears session information.
- Whether multiple accounts can coexist.
- Whether IDs are unique.
- Whether form submissions can produce duplicate records.

Pay particular attention to data integrity.

## 3.4 Bug investigation

Look for:

- JavaScript errors.
- Undefined references.
- Broken event listeners.
- Incorrect selectors.
- Duplicate event handlers.
- Invalid data references.
- Incorrect filtering logic.
- Search inconsistencies.
- Broken navigation.
- Storage synchronization problems.
- Form validation failures.
- Incorrect rendering after state changes.

Inspect actual browser behavior whenever browser automation is available.

Do not claim that a feature works merely because its code exists.

---

# 4. PHASE 2 — ARCHITECTURE REFINEMENT

After inspection, establish the target architecture.

Do not restructure everything unnecessarily.

Prefer incremental refactoring.

## 4.1 Core entity model

Refine the application around three fundamental entities.

### USER

Each account must represent exactly ONE identity.

Suggested structure:

{
  "id": "user_001",
  "username": "example",
  "name": "Example User",
  "email": "example@email.com",
  "bio": "Creative professional",
  "location": "Jakarta",
  "avatar": "assets/avatar.jpg",
  "cover": "assets/cover.jpg",
  "skills": ["JavaScript", "UI/UX"],
  "education": "University",
  "socialLinks": {
    "github": "",
    "linkedin": "",
    "website": ""
  },
  "createdAt": "ISO_DATE",
  "updatedAt": "ISO_DATE"
}

Adjust this schema to match the actual project requirements.

Avoid adding unnecessary fields.

### PORTFOLIO

Each user can publish multiple portfolios.

Suggested structure:

{
  "id": "portfolio_001",
  "userId": "user_001",
  "title": "Project Name",
  "slug": "project-name",
  "description": "Project description",
  "category": "Software Development",
  "thumbnail": "assets/project.jpg",
  "technologies": ["HTML", "CSS", "JavaScript"],
  "demoUrl": "",
  "repositoryUrl": "",
  "createdAt": "ISO_DATE",
  "updatedAt": "ISO_DATE"
}

The userId must reference an existing user.

Portfolio ownership must be preserved throughout CRUD operations.

### FOLLOW

Use a one-directional follow relationship.

Suggested structure:

{
  "id": "follow_001",
  "followerId": "user_001",
  "followingId": "user_002",
  "createdAt": "ISO_DATE"
}

Rules:

- A user cannot follow themselves.
- Duplicate follow relationships are prohibited.
- Unfollowing removes the corresponding relationship.
- Followers count must be calculated dynamically.
- Following count must be calculated dynamically.
- Follow relationships must persist after refreshing the browser.
- Deleting a user must remove related follow records.

### BOOKMARK

Preserve the existing Love / Bookmark functionality.

Inspect its current schema and reuse it if possible.

Do not create a duplicate bookmark implementation.

Ensure:

- A user cannot bookmark the same portfolio repeatedly.
- Bookmark state is persistent.
- Bookmark count or state is consistent.
- Removing a bookmark works correctly.

---

# 5. PHASE 3 — ACCOUNT AND PROFILE REFINEMENT

The account architecture must follow this principle:

ONE ACCOUNT = ONE IDENTITY = MULTIPLE PORTFOLIOS.

A user must not create multiple unrelated identities using the same account.

## Required behavior

1. Registration creates one user identity.
2. Login retrieves that identity.
3. Each user has one profile.
4. Each user can publish multiple portfolios.
5. Users can edit their own profile.
6. Users can edit their own portfolios.
7. Users can delete their own portfolios.
8. Users cannot modify another user's data.
9. Portfolio ownership must be determined using userId.
10. User profile pages display all portfolios belonging to that user.

## Profile page

Implement or improve a dedicated profile page.

It should display:

- Cover image.
- Avatar.
- Full name.
- Username.
- Biography.
- Location.
- Skills.
- Education, if available.
- Social links.
- Followers count.
- Following count.
- Follow / Following button.
- User portfolio collection.

Preserve the existing visual language.

## Dashboard

The user dashboard should provide:

- Profile management.
- Portfolio management.
- Create portfolio.
- Edit portfolio.
- Delete portfolio.
- Portfolio count.
- Followers count.
- Following count.

Do not introduce redundant dashboard functionality.

---

# 6. PHASE 4 — FOLLOW SYSTEM

Use OPTION B: FOLLOWERS.

Do not implement mutual connection requests.

The interaction must resemble a simplified social follow system.

## Follow button states

| State | Button |
|---|---|
| Not following | Follow |
| Following | Following |

Behavior:

- Clicking Follow creates a relationship.
- Clicking Following removes the relationship.
- The button updates immediately.
- Followers count updates immediately.
- Following count updates immediately.
- The state persists after refreshing.
- The logged-in user cannot follow themselves.
- Users cannot create duplicate relationships.

## Profile integration

Display:

- Followers.
- Following.

Allow users to inspect these lists.

The lists must display the corresponding user identities.

If there are no followers:

"Belum ada pengikut."

If the user follows nobody:

"Belum mengikuti siapa pun."

If no account is logged in, handle the action using the existing authentication flow.

Avoid fake social metrics.

For demo accounts, existing relationship data may be supplied through JSON seed data.

---

# 7. PHASE 5 — FEATURE COMPLETION

Inspect existing implementations before introducing anything new.

Implement missing features according to the following priorities.

## PRIORITY HIGH

### A. Portfolio Detail

Every portfolio card should open a dedicated detail view or page.

Include:

- Main image.
- Portfolio title.
- Owner identity.
- Description.
- Category.
- Technologies.
- Demo link.
- Repository link.
- Publication information.
- Bookmark action.
- Link to owner's profile.

Ensure that portfolio detail can be accessed through a stable identifier or slug.

### B. User Profile

Ensure every user has a dedicated profile page.

All portfolios must be grouped under their respective owners.

### C. Complete CRUD

Verify and complete:

- Create portfolio.
- Read portfolio.
- Update portfolio.
- Delete portfolio.

Ensure ownership validation.

### D. Search and Filter

Implement reliable:

- Keyword search.
- Category filtering.
- Combined search and filtering.
- Empty results handling.
- Reset filters.
- Search state consistency.

Search should consider relevant portfolio and user information.

### E. Account and Identity Consistency

Ensure the one-account-one-identity model is applied throughout the application.

### F. Responsive Functionality

Test and repair the application on:

- Desktop.
- Tablet.
- Mobile.

Do not redesign the visual layout.

## PRIORITY MEDIUM

### G. Category Explorer

Provide a way to explore portfolios by category.

Reuse existing category definitions where available.

### H. Bookmark Management

Verify the existing Love feature.

Provide a dedicated saved portfolio view if it does not already exist.

### I. Sorting

Support useful sorting options, such as:

- Newest.
- Oldest.
- Alphabetical.
- Most relevant.

Do not introduce fake popularity sorting without meaningful data.

### J. Form Validation

Implement consistent validation for:

- Registration.
- Login.
- Profile editing.
- Portfolio creation.
- Portfolio editing.

Validate:

- Required fields.
- Username uniqueness.
- Email format.
- URL format.
- Maximum text length.
- Image file type.
- Image file size.

### K. Empty States and Feedback

Ensure all major interactions provide feedback.

Examples:

- Profile updated successfully.
- Portfolio created successfully.
- Portfolio deleted successfully.
- You are now following this user.
- Portfolio saved.
- No portfolios found.
- No saved portfolios yet.

Reuse existing notification and modal styles.

---

# 8. PHASE 6 — UX AND ACCESSIBILITY

Apply consistent interaction principles throughout the application.

## Consistency

- Reuse existing button patterns.
- Reuse existing form patterns.
- Reuse existing modal patterns.
- Maintain consistent spacing.
- Maintain consistent interaction states.
- Maintain consistent navigation behavior.

## User feedback

Every meaningful action must have a visible response.

Avoid silent failures.

## Accessibility

Check:

- Semantic HTML.
- Form labels.
- Keyboard navigation.
- Focus states.
- Image alt attributes.
- Button accessibility.
- Appropriate ARIA attributes where necessary.
- Color contrast without changing the established palette unnecessarily.

## Error handling

Avoid uncaught JavaScript errors.

Provide understandable messages.

Never expose raw technical exceptions to ordinary users.

---

# 9. PHASE 7 — DATA MANAGEMENT AND LOCALSTORAGE

This is a critical part of the project.

Implement a reliable data management layer.

Avoid scattering direct LocalStorage operations throughout unrelated UI scripts.

Prefer a centralized storage abstraction.

Example conceptual structure:

StorageService:
- getUsers()
- getPortfolios()
- getFollows()
- getBookmarks()
- saveUsers()
- savePortfolios()
- saveFollows()
- saveBookmarks()
- initializeSeedData()
- validateData()
- migrateData()

Adapt the structure to the existing project architecture.

## Requirements

1. Use consistent storage keys.
2. Handle missing storage.
3. Handle malformed JSON.
4. Avoid overwriting existing user data during initialization.
5. Preserve existing accounts during application updates.
6. Generate unique IDs.
7. Validate entity references.
8. Prevent duplicate records.
9. Handle orphaned relationships.
10. Provide predictable initialization.

## Data migration

If the current project uses a different account or portfolio schema:

- Inspect the old structure.
- Identify existing user data.
- Design a migration strategy.
- Preserve data where possible.
- Avoid destructive migrations.
- Maintain backward compatibility when practical.

Do not simply delete existing LocalStorage keys to make the new implementation work.

If a clean reset is necessary for testing, provide a separate development-only reset mechanism.

## Image storage

LocalStorage has limited capacity.

Inspect the current image handling implementation.

Avoid storing unnecessarily large base64 images.

Prefer:

- Existing static asset references for demo content.
- Client-side image size validation.
- Appropriate compression if already supported.
- Clear limitations for user-uploaded images.

Do not introduce cloud image storage.

---

# 10. PHASE 8 — SECURITY AND TECHNICAL LIMITATIONS

Although this is a static academic project, apply reasonable frontend security practices.

Inspect:

- Unsafe innerHTML usage.
- User-controlled HTML injection.
- URL validation.
- External link handling.
- Image source validation.
- Accidental exposure of sensitive information.
- Password handling.
- Ownership validation.

Use safe DOM manipulation where practical.

Do not treat client-side ownership checks as real security boundaries.

Document that users can manipulate LocalStorage and browser JavaScript.

The application must be described as a static frontend simulation rather than a secure production social platform.

---

# 11. PHASE 9 — TESTING AND QUALITY ASSURANCE

Do not finish development merely because the application opens.

Test the actual interactions.

Create a test checklist.

## Account tests

- Register a new account.
- Reject duplicate usernames.
- Login.
- Logout.
- Reload the browser.
- Preserve the correct account session.
- Switch between multiple local accounts.

## Profile tests

- Edit profile.
- Update avatar.
- Update cover.
- Update biography.
- Update social links.
- Verify profile rendering.

## Portfolio tests

- Create multiple portfolios.
- Edit a portfolio.
- Delete a portfolio.
- Verify portfolio ownership.
- Open portfolio details.
- Refresh the page.
- Verify persistence.

## Follow tests

- Follow another user.
- Unfollow a user.
- Prevent self-following.
- Prevent duplicate follows.
- Verify follower count.
- Verify following count.
- Verify persistence.

## Bookmark tests

- Save a portfolio.
- Remove a saved portfolio.
- Prevent duplicate bookmarks.
- Verify saved portfolio list.
- Verify persistence.

## Search tests

- Search by title.
- Search by username.
- Search by category.
- Combine search and filters.
- Clear filters.
- Verify empty results.

## Responsive tests

Check the major application pages at representative viewport sizes.

## Regression tests

Ensure existing working features remain functional.

---

# 12. DEVELOPMENT EXECUTION STRATEGY

Follow this sequence.

IMPORTANT: This is an agentic task. You are expected to inspect, plan, implement, and verify rather than merely produce recommendations.

### STEP 1 — INSPECTION

Inspect the entire project.

Do not modify code.

### STEP 2 — AUDIT REPORT

Produce:

1. Directory overview.
2. Existing architecture.
3. Feature inventory.
4. Confirmed bugs.
5. Incomplete features.
6. Data architecture assessment.
7. UI preservation assessment.
8. Technical risks.

Separate confirmed findings from assumptions.

### STEP 3 — DEVELOPMENT PLAN

Create a prioritized implementation roadmap.

For every task include:

- Problem.
- Existing implementation.
- Proposed solution.
- Files affected.
- Dependencies.
- Potential regression risks.
- Verification criteria.

Save the report as:

`docs/PROJECT_AUDIT.md`

Save the implementation roadmap as:

`docs/DEVELOPMENT_ROADMAP.md`

If the docs directory does not exist, create it.

### STEP 4 — IMPLEMENTATION

Begin implementation after the audit and planning are complete.

Work in logical milestones.

Recommended order:

1. Data architecture refinement.
2. Account and identity refinement.
3. Multiple portfolio management.
4. User profile page.
5. Follow system.
6. Portfolio detail.
7. Search and filter refinement.
8. Category explorer.
9. Bookmark verification and completion.
10. Sorting.
11. UX and accessibility.
12. Responsive improvements.
13. Final regression testing.

Do not implement all changes in one massive rewrite.

### STEP 5 — VERIFICATION

After every milestone:

1. Review modified files.
2. Check JavaScript errors.
3. Verify the affected features.
4. Verify persistence.
5. Check unrelated existing features.
6. Confirm UI preservation.

Fix regressions before proceeding.

### STEP 6 — FINAL DOCUMENTATION

Update or create:

`docs/PROJECT_AUDIT.md`

`docs/DEVELOPMENT_ROADMAP.md`

`docs/IMPLEMENTATION_REPORT.md`

The implementation report must include:

- Completed features.
- Modified files.
- Added files.
- Fixed bugs.
- Remaining limitations.
- Testing results.
- Deployment considerations.

---

# 13. DEVELOPMENT RULES

Follow these principles:

1. Understand before modifying.
2. Preserve before replacing.
3. Reuse before recreating.
4. Refactor only when justified.
5. Implement incrementally.
6. Verify after every milestone.
7. Keep dependencies minimal.
8. Avoid unnecessary abstractions.
9. Keep code readable and explainable.
10. Prioritize functional correctness.
11. Preserve existing UI identity.
12. Keep everything statically deployable.

Do not introduce TypeScript, React, Vue, Angular, or other frameworks unless they already exist in the project and are essential to its current architecture.

Prefer the existing technology stack.

Do not introduce unnecessary packages.

Do not remove existing working features.

Do not fabricate testing results.

Do not claim successful deployment unless deployment has actually been verified.

If a requirement conflicts with the static architecture, explain the conflict and implement the best static-compatible alternative.

If a feature is already implemented correctly, preserve it and report it rather than rebuilding it.

---

# 14. FINAL SUCCESS CRITERIA

The project is considered successfully improved when:

- The existing UI style remains visually consistent.
- The application remains fully static.
- JSON continues to provide initial demo data.
- LocalStorage manages persistent browser-side interactions.
- One account represents one identity.
- One user can own multiple portfolios.
- Portfolio ownership is consistent.
- Every user has a dedicated profile.
- Follow and unfollow work correctly.
- Followers and following counts are accurate.
- Portfolio details work.
- Search and filtering are reliable.
- Existing Love / Bookmark functionality remains intact.
- Missing high- and medium-priority features are implemented.
- Responsive behavior is functional.
- Data survives browser refresh.
- Existing functionality does not regress.
- The application can still be deployed through Cloudflare Pages without backend infrastructure.
- Technical limitations are documented honestly.

---

# FINAL INSTRUCTION

Start with PHASE 1: COMPLETE PROJECT INSPECTION.

Do not modify any source code during the initial inspection.

After inspection, generate the audit report and development roadmap.

Then proceed with implementation autonomously, milestone by milestone, unless you encounter a genuine architectural ambiguity, destructive operation, or requirement conflict that requires clarification.

Your objective is not to make RuangKarya unnecessarily complex.

Your objective is to make it a coherent, polished, functional, maintainable, and academically explainable static web application.

Remember:

PRESERVE THE DESIGN.
IMPROVE THE EXPERIENCE.
MAINTAIN THE STATIC ARCHITECTURE.
BUILD ON THE EXISTING PROJECT.