<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Workspace Rules & Learnings

### 1. Next.js Routing & Middleware Conventions
* **Middleware Filename:** The standard Next.js `middleware.ts` file convention is deprecated in this project's version. Use **`proxy.ts`** in the root directory for all request interception and path routing protections.
* **Hydration Nesting:** Place `<SessionProvider>` inside the `<body>` tag, never wrapping the `<html>` element.
* **Theme Hydration Warning:** Always add `suppressHydrationWarning` to the `<html>` tag to ignore attribute mismatches caused by client-side theme injections (from `next-themes`).

### 2. NextAuth v5 & Prisma Database Configuration
* **JWT Session Strategy:** When using `PrismaAdapter` without defining a `Session` model in `schema.prisma`, you **must** explicitly declare `session: { strategy: "jwt" }` in NextAuth config to prevent database session creation errors.
* **relation Type Matching:** MongoDB relations must have identical field types. Since `User.id` is a `cuid` string, `Account.userId` must be `String` (do not annotate it with `@db.ObjectId`).
* **Circular Dependencies:** Avoid importing Server Actions that import `auth` back into `auth.ts` (e.g., `getUserById`). Perform Prisma calls directly inside NextAuth callbacks (e.g. `db.user.findUnique`) to prevent compilation/runtime imports from returning `undefined`.
* **Server Action Logout:** If `signOut()` from `next-auth/react` throws a `404` for `/api/auth/signout` on the client, use a Server Action importing `signOut` directly from `@/auth` to perform a server-side logout.

### 3. Icon Libraries & Assets
* **No Brand Logos in Lucide:** Brand logos (`Chrome`, `Github`, etc.) are removed from `lucide-react`. Define lightweight custom SVG components instead of trying to import them.

