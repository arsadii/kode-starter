// Clerk is optional for the starter so a freshly scaffolded project boots
// without credentials. Only the publishable key is checked: it is the one value
// available to both the server and the browser bundle.
export const isClerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith('pk_'),
)
