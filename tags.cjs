// Multi-tag classification for the exercise filters. Explicit `tags` in lesson data are merged with
// keyword rules over metadata (lang/topic/title/requirements) and, for technologies, the code itself.
const TAGS=['React','Next.js','TypeScript','JavaScript','Node.js','HTML','CSS','Security','Auth','Realtime','Testing','Performance','Accessibility','State & Data']
const rules={
 'React':{meta:/\bReact\b|JSX|Zustand|Redux|TanStack|Testing Library/i,code:/\buse(State|Effect|Memo|Callback|Ref|Reducer|Context|Optimistic|ActionState|FormStatus|Transition|DeferredValue|SyncExternalStore|Id)\b|from ['"]react['"]/},
 'Next.js':{meta:/Next\.js|\bNext \d/,code:/from ['"]next\/|['"]use server['"]|['"]use cache['"]/},
 'TypeScript':{meta:/TypeScript/i,code:/:\s*(string|number|boolean|Promise<|Record<)|\binterface\s+\w+|\btype\s+\w+\s*=/},
 'JavaScript':{meta:/JavaScript/i},
 'Node.js':{meta:/Node\.js|Express|\bNode\b/i,code:/from ['"]node:|require\(['"]node:|express\(\)/},
 'HTML':{meta:/\bHTML\b|semantic|markup/i},
 'CSS':{meta:/\bCSS\b|container quer|layout shift|\bCLS\b/i},
 'Security':{meta:/secur|XSS|CSRF|CSP|inject|sanitiz|secret|open redirect|IDOR|authoriz|prototype pollution|ReDoS|origin check|postMessage|leak(ed)? (to|into) (the )?client|Trusted Types|CVE|vulnerab|data exposure/i},
 'Auth':{meta:/\bauth|log ?in\b|sign ?in|session|token|bearer|JWT|OAuth|password|permission|role\b|admin/i},
 'Realtime':{meta:/realtime|real-time|WebSocket|socket|EventSource|server-sent|\bSSE\b|live (price|feed|auction|data)|price feed|subscri(be|ption)|ticks?\b|polling|deltas?\b/i},
 'Testing':{meta:/\btest|Playwright|MSW|Testing Library|\bE2E\b/i},
 'Performance':{meta:/perform|\bINP\b|\bLCP\b|\bCLS\b|re-?render|memo|bundle|virtualiz|waterfall|long task|lazy|debounce|throttl|Compiler/i},
 'Accessibility':{meta:/accessib|a11y|screen reader|keyboard|aria|focus|label|combobox|dialog|contrast|reduced motion/i},
 'State & Data':{meta:/\bstate\b|cache|caching|TanStack|React Query|Zustand|Redux|store\b|optimistic|pagination|revalidat|context/i}
}
// Hand-curated tags for existing exercises (keyword rules alone mis-tag e.g. "next page" as Next.js).
const curated={
"Shipping fees": [
"JavaScript"
],
"Profile save button": [
"React",
"Accessibility",
"State & Data"
],
"Product sorting": [
"JavaScript"
],
"Guest list": [
"React",
"Accessibility",
"State & Data"
],
"Sending invitations": [
"JavaScript"
],
"Countdown timer": [
"React"
],
"Product variants in the cart": [
"React",
"State & Data"
],
"API responses": [
"TypeScript"
],
"React Form & Derived State": [
"React",
"TypeScript",
"Security",
"Accessibility",
"State & Data"
],
"Paginated search": [
"React",
"State & Data"
],
"Notification context": [
"React",
"Performance",
"State & Data"
],
"Profile picture upload": [
"JavaScript",
"Security"
],
"User preferences hook": [
"React",
"State & Data"
],
"Optimistic favorites": [
"React",
"State & Data"
],
"Report cache": [
"TypeScript",
"Security",
"State & Data"
],
"Live price feed": [
"React",
"Realtime",
"Performance"
],
"File upload queue": [
"JavaScript",
"Performance"
],
"Draft autosave": [
"React",
"State & Data"
],
"Safe checkout": [
"TypeScript",
"State & Data"
],
"Inventory synchronization": [
"React",
"Realtime",
"State & Data"
],
"Newsletter Signup Pending State": [
"React",
"Accessibility"
],
"Coupon Redeem Action": [
"React",
"State & Data"
],
"Gallery Ref Registry": [
"React"
],
"Accessible Radio Group IDs": [
"React",
"Accessibility",
"Testing"
],
"Tooltip Positioning Flicker": [
"React",
"Performance"
],
"Shipping Address Editor": [
"React",
"State & Data"
],
"Orders Table Filtering": [
"React",
"Performance"
],
"Report Export Error Handling": [
"React"
],
"Product Reviews with use()": [
"React",
"State & Data"
],
"Optimistic Like Button": [
"React",
"Accessibility",
"State & Data"
],
"Chat Room Effect Events": [
"React",
"Realtime"
],
"Match Center Activity Tabs": [
"React",
"Realtime"
],
"Leaderboard Under React Compiler": [
"React",
"Performance"
],
"Session and Theme Context": [
"React",
"Auth",
"Performance",
"State & Data"
],
"Live Auction Room": [
"React",
"Realtime"
],
"Large Catalog Search Filtering": [
"React",
"Performance"
],
"Feature Flag Store Hooks": [
"React",
"State & Data"
],
"Team Dashboard Loading": [
"React",
"Performance",
"State & Data"
],
"Kanban Card Reordering": [
"React",
"Accessibility",
"Performance"
],
"Invoice Detail Page": [
"React",
"Security"
],
"Blog Post Page": [
"Next.js"
],
"Order Detail Page": [
"Next.js",
"Security",
"Auth"
],
"Comment Timestamp Hydration": [
"Next.js"
],
"Weather Widget": [
"Next.js",
"Security"
],
"Product Search Filters": [
"Next.js",
"Accessibility"
],
"Login Return Flow": [
"Next.js",
"Security",
"Auth"
],
"Account Dashboard Page": [
"Next.js",
"Performance"
],
"Marketing Hero Section": [
"Next.js",
"Performance",
"Accessibility"
],
"Blog Post Server Actions": [
"Next.js",
"Security",
"Auth"
],
"Add To Cart Action": [
"Next.js",
"Security",
"Auth",
"State & Data"
],
"Admin Area Protection": [
"Next.js",
"Security",
"Auth"
],
"Cached Account Summary": [
"Next.js",
"Security",
"Auth",
"State & Data"
],
"Cached Quote Error Handling": [
"Next.js",
"State & Data"
],
"Stale Profile After Save": [
"Next.js",
"State & Data"
],
"Profile Page Props": [
"Next.js",
"Security",
"Auth"
],
"Email Preferences Endpoints": [
"Next.js",
"Security",
"Auth"
],
"CMS Article Page": [
"Next.js",
"Security"
],
"Dependency Upgrade PR": [
"Next.js",
"Node.js",
"Security"
],
"Localized Blog Metadata": [
"Next.js",
"HTML"
],
"Next 15 Caching Migration": [
"Next.js",
"Auth",
"State & Data"
],
"Exam Leaderboard": [
"TypeScript"
],
"Region Order Summary": [
"JavaScript"
],
"Route Permission Map": [
"TypeScript",
"Security",
"Auth"
],
"Multi-Currency Invoice Totals": [
"JavaScript"
],
"Feature Flag Rollout Check": [
"TypeScript"
],
"Search Box Debounce": [
"JavaScript",
"Performance"
],
"Subscription Access Switch": [
"TypeScript",
"Auth"
],
"Coupon Code Validation": [
"JavaScript",
"Security",
"Performance"
],
"Payouts Under Type Stripping": [
"TypeScript",
"Node.js"
],
"Billing Period Close": [
"TypeScript",
"Node.js"
],
"Payment Webhook Handler": [
"TypeScript",
"Node.js",
"Security"
],
"Search Timeout and Abort": [
"JavaScript"
],
"Batched User Loader": [
"JavaScript",
"Performance"
],
"Preferences Deep Merge": [
"JavaScript",
"Security"
],
"Monthly Billing Schedule": [
"TypeScript"
],
"Invoice Export Pagination": [
"JavaScript",
"Performance"
],
"Revenue Widget": [
"JavaScript",
"Security",
"Performance"
],
"Localized Plurals and Names": [
"TypeScript"
],
"Analytics Worker Messaging": [
"JavaScript",
"Performance"
],
"Notification Channel Typing": [
"TypeScript"
],
"Delete Confirmation Dialog": [
"React",
"HTML",
"Accessibility"
],
"Signup Field Errors": [
"React",
"HTML",
"Accessibility"
],
"Toast Auto-Dismiss Test": [
"React",
"Testing"
],
"Marketing Page Markup": [
"HTML",
"Accessibility"
],
"Profile Website Link": [
"React",
"Security"
],
"Order History Async Test": [
"React",
"Testing"
],
"Invoice List Filters": [
"React",
"State & Data"
],
"Cart Badge Store": [
"React",
"Performance",
"State & Data"
],
"Address Autocomplete Combobox": [
"React",
"Accessibility"
],
"Responsive Status Card Styles": [
"CSS",
"Accessibility"
],
"Transaction Table Filter INP": [
"React",
"Performance"
],
"Sales Analytics Route": [
"React",
"Performance"
],
"Payment Iframe postMessage": [
"React",
"Security",
"Auth"
],
"Support Page Chat Widget": [
"Node.js",
"HTML",
"Security"
],
"Profile API Tests": [
"React",
"Testing",
"State & Data"
],
"Flaky Checkout E2E Suite": [
"Testing"
],
"Optimistic Task Toggle Cache": [
"React",
"State & Data"
],
"Inbox Slice and Thunk": [
"React",
"State & Data"
],
"Offline Service Worker Cache": [
"JavaScript",
"Performance",
"State & Data"
],
"Infinite Activity Feed": [
"React",
"Performance"
]
}
function tagsFor(x){
 let out=new Set((x.tags||curated[x.titleEn]||[]).filter(t=>TAGS.includes(t)))
 if(!out.size){
  const meta=[x.lang,x.topic,x.titleEn,x.requirements].join(' ')
  for(const [tag,r] of Object.entries(rules))if(r.meta.test(meta)||r.code?.test(x.code||''))out.add(tag)
 }
 // Language tags: Next.js implies React; every code exercise is TypeScript or JavaScript.
 if(out.has('Next.js'))out.add('React')
 if(!out.has('TypeScript')&&!out.has('JavaScript')&&!/^(HTML|CSS)$/.test(x.lang))
  out.add(/TypeScript/.test(x.lang)||rules.TypeScript.code.test(x.code||'')?'TypeScript':'JavaScript')
 return TAGS.filter(t=>out.has(t))
}
module.exports={TAGS,tagsFor}
