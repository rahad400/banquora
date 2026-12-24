## AI Coding Guidelines

### 1. UI Library
- Use **shadcn/ui** as the primary UI component library.
- Reuse existing shadcn/ui components whenever possible.
- Do not create custom components when an existing component can do the job.
- Customize shadcn/ui components when needed.
- Keep the UI consistent, modern, responsive, and accessible.

### 2. Reusable Components
- Create reusable components when they are genuinely needed.
- Avoid unnecessary component duplication.
- Keep components small, focused, and easy to understand.
- Use shared components for UI elements repeated across multiple pages.
- Do not over-engineer simple UI sections.

### 3. Simple Logic
- Always write beginner-friendly, readable code.
- Prefer simple solutions over complex abstractions.
- Avoid unnecessary hooks, functions, conditions, and dependencies.
- Avoid overcomplicated state management.
- Use TypeScript with proper types.
- Never use `any` unless absolutely necessary.

### 4. Meaningful Naming
Use clear, descriptive, and consistent names.

- **Components:** PascalCase (e.g. `HeroSection.tsx`, `MenuCard.tsx`)
- **Functions:** camelCase (e.g. `getMenuItems`, `handleSubmit`)
- **Variables:** camelCase (e.g. `menuItems`, `isLoading`)
- **Folders:** lowercase and meaningful (e.g. `components`, `menu`, `services`)
- **Files:** descriptive names that explain their purpose.

Avoid unclear names such as `Comp1`, `Data`, `Helper`, `Utils2`, or `temp`.

### 5. Project Structure
- Follow the existing project folder structure.
- Organize components by feature or purpose.
- Keep frontend, backend, API, and shared UI code properly separated.
- Do not create unnecessary folders or files.

### 6. Code Quality
- Keep code clean, maintainable, and easy to debug.
- Avoid duplicate code.
- Do not add unnecessary packages.
- Preserve existing project functionality.
- Fix errors without introducing unrelated changes.
- Do not use `console.log` in final production code.

### 7. AI Development Behavior
- Inspect existing code before making changes.
- Follow the installed framework documentation.
- Understand the existing implementation before editing.
- Make only necessary changes.
- Explain important changes briefly.
- Never overcomplicate code just to make it look professional.

**Main Principle:** Build a premium, modern, reusable, and maintainable application using simple logic and meaningful naming. Prioritize readability over unnecessary complexity.