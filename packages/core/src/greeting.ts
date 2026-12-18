// The public SDK owns the runtime contract so publishable packages never
// depend on or embed this private workspace package.
export { formatGreeting, type GreetingOptions } from '@template/sdk';
