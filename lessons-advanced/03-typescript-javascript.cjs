module.exports = [
{
  level: 'Medium',
  titleVi: 'Bảng xếp hạng điểm thi',
  titleEn: 'Exam Leaderboard',
  lang: 'TypeScript',
  topic: 'Type predicates',
  requirements: 'A score of 0 is a valid result and must count toward the average and the ranking. Attempts whose score is null are ungraded and must be excluded everywhere. The average is computed over graded attempts only and is 0 when there are none. Ranking is by score descending, with ties broken by the earliest submittedAt.',
  requirementsVi: 'Điểm 0 là kết quả hợp lệ và phải được tính vào điểm trung bình và bảng xếp hạng. Các attempt có score là null là chưa chấm và phải bị loại ở mọi nơi. Điểm trung bình chỉ tính trên các attempt đã chấm và bằng 0 khi không có attempt nào. Xếp hạng theo score giảm dần, nếu bằng điểm thì ưu tiên submittedAt sớm hơn.',
  code: `type Attempt = { userId: string; score: number | null; submittedAt: string }

function isGraded(a: Attempt): a is Attempt & { score: number } {
  return a.submittedAt !== ''
}

export function leaderboard(attempts: Attempt[], top: number) {
  const scores = attempts
    .map(a => a.score)
    .filter((s): s is number => !!s)
  const average = scores.reduce((sum, s) => sum + s, 0) / scores.length

  const ranked = attempts
    .filter(isGraded)
    .sort((a, b) => b.score - a.score)
    .slice(0, top)

  return { average, ranked }
}`,
  criteria: 'Truthiness filter drops valid 0 scores (use s !== null, or rely on TS 5.5 inferred predicate from s !== null), explicit type predicate isGraded is unchecked and tests the wrong field so null scores reach the sort as numbers, user-defined predicates are as unsafe as a cast, empty input gives NaN average (return 0), missing tie-breaker on submittedAt (compare ISO strings or Date values), mention impact on fairness of rankings, suggest tests with 0, null and empty input'
},
{
  level: 'Medium',
  titleVi: 'Tổng hợp đơn hàng theo khu vực',
  titleEn: 'Region Order Summary',
  lang: 'JavaScript',
  topic: 'Object.groupBy',
  requirements: 'Return a summary for every region in REGIONS with order count, revenue in cents and the ID of the newest order. Orders whose region is not in REGIONS must be reported under an extra other bucket instead of being dropped. The caller array of orders must not be reordered or mutated. Each order has createdAt as an ISO 8601 string and totalCents as an integer.',
  requirementsVi: 'Trả về summary cho mọi region trong REGIONS gồm số đơn, doanh thu tính bằng cents và ID của đơn mới nhất. Các đơn có region không nằm trong REGIONS phải được báo cáo trong một bucket other bổ sung thay vì bị bỏ qua. Mảng orders của caller không được bị sắp xếp lại hay mutate. Mỗi order có createdAt là chuỗi ISO 8601 và totalCents là số nguyên.',
  code: `const REGIONS = ['us', 'eu', 'apac']

export function regionSummary(orders) {
  const newestFirst = orders.sort((a, b) => b.createdAt - a.createdAt)
  const groups = Object.groupBy(newestFirst, o => o.region)
  const summary = {}

  for (const region of REGIONS) {
    if (!groups.hasOwnProperty(region)) {
      summary[region] = { count: 0, revenueCents: 0, latest: null }
      continue
    }
    const list = groups[region]
    summary[region] = {
      count: list.length,
      revenueCents: list.reduce((t, o) => t + o.totalCents, 0),
      latest: list[0].id,
    }
  }
  return summary
}`,
  criteria: 'Object.groupBy returns a null-prototype object so groups.hasOwnProperty throws TypeError (use Object.hasOwn or Map.groupBy), sort mutates the caller array (use toSorted or sort after copying), subtracting ISO strings yields NaN so ordering is undefined (compare Date.parse values or localeCompare on ISO strings), regions outside REGIONS are silently dropped (add other bucket), severity order with the crash first, edge cases for empty input and identical timestamps'
},
{
  level: 'Medium',
  titleVi: 'Bản đồ phân quyền route',
  titleEn: 'Route Permission Map',
  lang: 'TypeScript',
  topic: 'satisfies vs as',
  requirements: 'Every route in the Route union must declare its allowed roles, and a missing route must be a compile-time error. Unknown or unlisted paths must be denied. Query strings and a trailing slash must not change the access decision. Temporary access is granted per session and must never change the global policy shared by all users.',
  requirementsVi: 'Mọi route trong union Route phải khai báo các role được phép, và thiếu route phải là lỗi lúc compile. Các path không xác định hoặc không có trong danh sách phải bị từ chối. Query string và dấu gạch chéo ở cuối không được làm thay đổi quyết định truy cập. Quyền tạm thời được cấp theo từng session và không bao giờ được thay đổi policy toàn cục dùng chung cho mọi người dùng.',
  code: `type Role = 'viewer' | 'editor' | 'admin'
type Route = '/dashboard' | '/billing' | '/settings' | '/audit-log'

const ROUTE_ROLES = {
  '/dashboard': ['viewer', 'editor', 'admin'],
  '/billing': ['admin'],
  '/settings': ['editor', 'admin'],
} as Record<Route, Role[]>

export function canAccess(role: Role, path: string): boolean {
  const allowed = ROUTE_ROLES[path as Route]
  if (!allowed) return true
  return allowed.includes(role)
}

export function grantTemporaryAccess(path: Route, role: Role) {
  ROUTE_ROLES[path].push(role)
}`,
  criteria: 'as Record cast hides the missing /audit-log entry (use satisfies Record<Route, readonly Role[]> so missing keys error), missing entry plus if (!allowed) return true makes the audit log fail open to every role (deny by default), path as Route is an unchecked cast (normalize by stripping query and trailing slash then narrow with a type guard or Object.hasOwn), grantTemporaryAccess mutates the shared module-level policy and escalates all users (store grants per session, make arrays readonly/as const), security impact ranked first'
},
{
  level: 'Medium',
  titleVi: 'Tổng tiền hóa đơn đa tiền tệ',
  titleEn: 'Multi-Currency Invoice Totals',
  lang: 'JavaScript',
  topic: 'Money and Intl',
  requirements: 'Line prices arrive as integer minor units in unitCents together with an integer quantity. All amounts returned must be integers in minor units, and totalCents must equal subtotalCents plus taxCents exactly. Tax is rounded once, half up, on the invoice subtotal. The label is formatted with Intl for the invoice currency and the customer locale, including currencies without decimals such as JPY.',
  requirementsVi: 'Giá mỗi dòng đến dưới dạng số nguyên minor unit trong unitCents cùng với quantity là số nguyên. Mọi số tiền trả về phải là số nguyên tính bằng minor unit, và totalCents phải đúng bằng subtotalCents cộng taxCents. Thuế được làm tròn một lần, half up, trên subtotal của hóa đơn. Label được định dạng bằng Intl theo currency của hóa đơn và locale của khách hàng, kể cả các currency không có phần thập phân như JPY.',
  code: `export function invoiceTotals(lines, taxRate, currency, locale) {
  let subtotal = 0
  for (const line of lines) {
    subtotal += (line.unitCents / 100) * line.quantity
  }
  const tax = subtotal * taxRate
  const total = subtotal + tax

  return {
    subtotalCents: subtotal * 100,
    taxCents: tax * 100,
    totalCents: Math.round(total * 100),
    label: '$' + total.toFixed(2) + ' ' + currency,
  }
}`,
  criteria: 'Converting to decimal dollars introduces floating-point error so subtotalCents and taxCents are non-integers (keep integer cents throughout, multiply unitCents by quantity), tax never rounded and total rounded separately so totalCents can differ from subtotal plus tax by a cent (round tax once then add), hardcoded dollar sign and toFixed(2) ignore currency and locale and break JPY (use Intl.NumberFormat with style currency, dividing by 10 ** fraction digits from resolvedOptions), validate quantity and unitCents as non-negative integers, mention reconciliation/accounting impact, test with 0.1-style values and JPY'
},
{
  level: 'Medium',
  titleVi: 'Kiểm tra feature flag',
  titleEn: 'Feature Flag Rollout Check',
  lang: 'TypeScript',
  topic: 'noUncheckedIndexedAccess',
  requirements: 'Unknown flag keys must return false instead of throwing. A disabled flag is a kill switch and must be off for everyone, including users on the allow list. Users on the allow list of an enabled flag always get it. Otherwise a user is in the rollout when their stable bucket from 0 to 99 is strictly below rolloutPercent, so 0 means nobody and 100 means everybody.',
  requirementsVi: 'Flag key không xác định phải trả về false thay vì throw. Flag bị tắt là kill switch và phải tắt với tất cả mọi người, kể cả người dùng trong allow list. Người dùng trong allow list của một flag đang bật luôn được bật. Ngoài ra, người dùng thuộc rollout khi bucket ổn định từ 0 đến 99 của họ nhỏ hơn hẳn rolloutPercent, nên 0 nghĩa là không ai và 100 nghĩa là tất cả.',
  code: `type Flag = { enabled: boolean; rolloutPercent: number; allowList: string[] }

declare function loadFlags(): Record<string, Flag>
const flags = loadFlags()

function bucket(userId: string, key: string): number {
  let h = 0
  for (const ch of userId + ':' + key) h = (h * 31 + ch.charCodeAt(0)) | 0
  return h % 100
}

export function isEnabled(key: string, userId: string): boolean {
  const flag = flags[key]
  if (flag.allowList.includes(userId)) return true
  if (!flag.enabled) return false
  return bucket(userId, key) <= flag.rolloutPercent
}

export function enabledFlags(userId: string): string[] {
  return Object.keys(flags).filter(k => isEnabled(k, userId))
}`,
  criteria: 'flags[key] is typed Flag but may be undefined at runtime so unknown keys throw (enable noUncheckedIndexedAccess, guard with Object.hasOwn or use a Map), allow list checked before enabled so the kill switch does not work, | 0 can produce a negative hash so h % 100 is negative and those users are always in the rollout (use >>> 0 or Math.abs with care), <= makes 0% rollout still enable bucket 0 (use <), Record<string, Flag> on a plain object also exposes inherited keys like constructor, incident impact of a broken kill switch'
},
{
  level: 'Medium',
  titleVi: 'Ô tìm kiếm có debounce',
  titleEn: 'Search Box Debounce',
  lang: 'JavaScript',
  topic: 'Debounce and this',
  requirements: 'A search request fires once, 300 ms after the user stops typing, using the latest input value. The debounce helper must preserve the this value and pass the original arguments to the wrapped function. Destroying the search box must cancel any pending call and remove its listener.',
  requirementsVi: 'Request tìm kiếm được gửi một lần, 300 ms sau khi người dùng ngừng gõ, với giá trị input mới nhất. Helper debounce phải giữ nguyên giá trị this và truyền đúng các argument gốc cho hàm được bọc. Khi destroy ô tìm kiếm phải hủy mọi lời gọi đang chờ và gỡ listener.',
  code: `export function debounce(fn, wait) {
  let timer
  return function (...args) {
    if (timer) return
    timer = setTimeout(() => {
      fn(args)
      timer = null
    }, wait)
  }
}

export class SearchBox {
  constructor(input, api) {
    this.input = input
    this.api = api
    this.lastQuery = ''
    input.addEventListener('input', debounce(this.onInput, 300))
  }

  onInput(event) {
    this.lastQuery = event.target.value
    this.api.search(this.lastQuery)
  }

  destroy() {
    this.input.removeEventListener('input', this.onInput)
  }
}`,
  criteria: 'Early return while a timer is pending makes it a leading-edge throttle that uses the first keystroke instead of the latest (clearTimeout and reschedule on every call), fn(args) passes an array instead of spreading, this is lost twice (unbound this.onInput method and fn called without apply), removeEventListener uses a different function reference so the listener is never removed, no cancel method so a pending search fires after destroy, propose debounced function with cancel, stored bound handler or AbortController signal for addEventListener'
},
{
  level: 'Medium',
  titleVi: 'Quyền premium theo trạng thái gói',
  titleEn: 'Subscription Access Switch',
  lang: 'TypeScript',
  topic: 'Exhaustive unions',
  requirements: 'Trialing users have premium until trialEndsAt, and past_due users keep it until graceEndsAt. Canceled users keep premium until endedAt, and paused users never have premium. All end timestamps are exclusive, so access stops at exactly that instant. Adding a new status to the union must be a compile error until it is handled.',
  requirementsVi: 'Người dùng trialing có premium đến trialEndsAt, và người dùng past_due giữ premium đến graceEndsAt. Người dùng canceled giữ premium đến endedAt, còn người dùng paused không bao giờ có premium. Mọi timestamp kết thúc đều exclusive, nên quyền truy cập dừng đúng tại thời điểm đó. Thêm một status mới vào union phải gây lỗi compile cho đến khi được xử lý.',
  code: `type Subscription =
  | { status: 'trialing'; trialEndsAt: Date }
  | { status: 'active'; renewsAt: Date; seats: number }
  | { status: 'past_due'; graceEndsAt: Date }
  | { status: 'canceled'; endedAt: Date }
  | { status: 'paused'; resumesAt: Date }

export function canUsePremium(sub: Subscription, now: Date): boolean {
  switch (sub.status) {
    case 'trialing':
      return now < sub.trialEndsAt
    case 'active':
      return true
    case 'past_due':
      return now <= sub.graceEndsAt
    case 'canceled':
      return now < (sub as any).renewsAt
    default:
      return true
  }
}

export function seatCount(sub: Subscription): number {
  return (sub as { seats: number }).seats ?? 1
}`,
  criteria: 'default returns true so paused users get premium (handle paused explicitly), no never exhaustiveness check so new statuses silently fall through (default: const _x: never = sub), canceled reads renewsAt through as any which is undefined so canceled users lose access immediately (use sub.endedAt, discriminated narrowing removes need for casts), past_due uses <= violating exclusive end (use <, compare getTime), seatCount cast bypasses narrowing (check sub.status === active), revenue and support impact'
},
{
  level: 'Medium',
  titleVi: 'Kiểm tra mã giảm giá',
  titleEn: 'Coupon Code Validation',
  lang: 'JavaScript',
  topic: 'RegExp state and ReDoS',
  requirements: 'A coupon code is 4 to 20 characters of letters and digits, optionally split into groups by single hyphens. Input is case-insensitive, trimmed, and stored in uppercase. Codes come from a public form, so validation must run in linear time on any input. The same code must never be applied to a cart twice.',
  requirementsVi: 'Mã coupon dài từ 4 đến 20 ký tự gồm chữ cái và chữ số, có thể chia nhóm bằng một dấu gạch ngang đơn. Input không phân biệt hoa thường, được trim và lưu dạng chữ hoa. Mã đến từ một form công khai, nên việc validate phải chạy trong thời gian tuyến tính với mọi input. Cùng một mã không bao giờ được áp dụng hai lần cho một giỏ hàng.',
  code: `const CODE_PATTERN = /^([A-Z0-9]+-?)+$/gi

export function validateCoupons(codes) {
  const valid = []
  const rejected = []
  for (const raw of codes) {
    const code = raw.trim()
    if (CODE_PATTERN.test(code)) valid.push(code)
    else rejected.push(raw)
  }
  return { valid, rejected }
}

export function applyCoupon(cart, code) {
  if (!CODE_PATTERN.test(code)) throw new Error('Invalid coupon')
  cart.coupons.push(code.toUpperCase())
  return cart
}`,
  criteria: 'g flag makes test stateful via lastIndex so identical valid codes alternate between pass and fail (drop g), nested quantifier ([A-Z0-9]+-?)+ causes catastrophic backtracking on long non-matching input (ReDoS; use ^[A-Z0-9]+(?:-[A-Z0-9]+)*$ plus length check first), no 4 to 20 length limit and trailing hyphen accepted, applyCoupon does not trim, allows duplicates and mutates cart (normalize then check includes, return new cart), validateCoupons returns non-uppercased codes, security impact of ReDoS on the server ranked high'
},
{
  level: 'Hard',
  titleVi: 'Dịch vụ payout chạy bằng type stripping',
  titleEn: 'Payouts Under Type Stripping',
  lang: 'TypeScript',
  topic: 'erasableSyntaxOnly',
  requirements: 'This service runs directly with Node built-in TypeScript type stripping, with erasableSyntaxOnly and verbatimModuleSyntax enabled in tsconfig. Payout status is persisted in the ledger and must stay readable when new statuses are added later. The platform fee is 2.5% of gross, rounded half up to whole cents. Gross amounts must be positive integers in cents, and anything else is rejected.',
  requirementsVi: 'Service này chạy trực tiếp bằng TypeScript type stripping có sẵn của Node, với erasableSyntaxOnly và verbatimModuleSyntax được bật trong tsconfig. Status của payout được lưu vào ledger và phải đọc được khi sau này thêm status mới. Phí nền tảng là 2.5% của gross, làm tròn half up đến cent nguyên. Số tiền gross phải là số nguyên dương tính bằng cents, mọi giá trị khác đều bị từ chối.',
  code: `import express = require('express')
import { Ledger } from './ledger'

export enum PayoutStatus {
  Pending,
  Sent,
  Failed,
}

export namespace Fees {
  export const PLATFORM_BPS = 250
  export function platformFee(amountCents: number) {
    return amountCents * PLATFORM_BPS / 10000
  }
}

export class PayoutService {
  constructor(private ledger: Ledger, private readonly currency = 'USD') {}

  async create(sellerId: string, grossCents: number) {
    const fee = Fees.platformFee(grossCents)
    const payout = {
      sellerId,
      netCents: grossCents - fee,
      status: PayoutStatus.Pending,
      currency: this.currency,
    }
    await this.ledger.insert(payout)
    return payout
  }
}

export const router = express.Router()`,
  criteria: 'enum, namespace with runtime values, constructor parameter properties and import = require are non-erasable syntax that Node type stripping rejects and erasableSyntaxOnly flags (use string-literal union plus as const object, plain module exports, explicit fields assigned in constructor, ESM import), Ledger is type-only so with verbatimModuleSyntax the import survives and fails at runtime (import type), numeric enum persisted as 0/1/2 so inserting or reordering members corrupts stored history (persist stable strings), fee produces fractional cents (Math.round on integer math), missing validation of grossCents as positive safe integer, discuss migration of existing numeric rows'
},
{
  level: 'Hard',
  titleVi: 'Đóng kỳ thanh toán',
  titleEn: 'Billing Period Close',
  lang: 'TypeScript',
  topic: 'using / await using',
  requirements: 'Only one worker may close a billing period for an account at a time, using a Postgres session-level advisory lock. The lock must be released on the same connection that acquired it, before that connection is returned to the pool. A failed close must roll back, release everything, and surface the error to the caller. Accounts with no usage are invoiced for 0 units, and a worker must not wait more than 5 seconds for the lock.',
  requirementsVi: 'Tại một thời điểm chỉ một worker được đóng kỳ thanh toán cho một account, bằng session-level advisory lock của Postgres. Lock phải được nhả trên chính connection đã lấy nó, trước khi connection đó được trả về pool. Một lần đóng kỳ thất bại phải rollback, giải phóng mọi tài nguyên và báo lỗi lên caller. Account không có usage được lập hóa đơn 0 unit, và worker không được chờ lock quá 5 giây.',
  code: `type Db = { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }>; release(): void }
type Pool = { connect(): Promise<Db> }

class AdvisoryLock {
  constructor(private db: Db, private key: string) {}
  static async acquire(db: Db, key: string) {
    await db.query('SELECT pg_advisory_lock(hashtext($1))', [key])
    return new AdvisoryLock(db, key)
  }
  async [Symbol.asyncDispose]() {
    await this.db.query('SELECT pg_advisory_unlock(hashtext($1))', [this.key])
  }
}

export async function closeBillingPeriod(pool: Pool, accountId: string) {
  const db = await pool.connect()
  using lock = await AdvisoryLock.acquire(db, 'billing:' + accountId)
  await db.query('BEGIN')
  try {
    const usage = await db.query(
      'SELECT sum(units) AS units FROM usage WHERE account_id = $1', [accountId])
    await db.query(
      'INSERT INTO invoices (account_id, units) VALUES ($1, $2)', [accountId, usage.rows[0].units])
    await db.query('COMMIT')
  } catch (err) {
    await db.query('ROLLBACK')
  }
  db.release()
}`,
  criteria: 'using requires Symbol.dispose so a class with only Symbol.asyncDispose throws TypeError at declaration (use await using), even with await using the lock is disposed at scope exit after db.release so unlock runs on a connection already back in the pool (another request may hold it) and session lock leaks, db.release not in finally leaks connections on error, catch swallows the error so the caller thinks the close succeeded, sum() returns null for no rows (COALESCE to 0), pg_advisory_lock blocks indefinitely (pg_try_advisory_lock with retry or SET lock_timeout), dispose should be idempotent and the connection itself can be a disposable via AsyncDisposableStack, prioritize double billing and pool exhaustion'
},
{
  level: 'Hard',
  titleVi: 'Xử lý webhook thanh toán',
  titleEn: 'Payment Webhook Handler',
  lang: 'TypeScript',
  topic: 'Runtime validation and brands',
  requirements: 'The signature is an HMAC of the raw request body and must be verified before the payload is trusted. Only payment.succeeded and payment.refunded events change balances, and any other type is acknowledged and ignored. Amounts must be positive integers in minor units, and the currency must match the account currency. The provider retries a delivery until it gets a success response, and every event must be applied exactly once even across multiple server instances and restarts.',
  requirementsVi: 'Signature là HMAC của raw request body và phải được verify trước khi tin tưởng payload. Chỉ các event payment.succeeded và payment.refunded mới thay đổi số dư, mọi type khác được acknowledge và bỏ qua. Số tiền phải là số nguyên dương tính bằng minor unit, và currency phải khớp với currency của account. Provider sẽ retry một lần gửi cho đến khi nhận được phản hồi thành công, và mỗi event phải được áp dụng đúng một lần kể cả khi có nhiều server instance và khi restart.',
  code: `type Cents = number & { readonly __brand: 'Cents' }
type AccountId = string & { readonly __brand: 'AccountId' }

interface PaymentEvent {
  id: string
  type: 'payment.succeeded' | 'payment.refunded'
  accountId: AccountId
  amount: Cents
  currency: string
}

declare function verifySignature(payload: string, sig: string): boolean
declare function credit(account: AccountId, amount: Cents): Promise<void>

const processed = new Set<string>()

export async function handleWebhook(rawBody: string, signature: string) {
  const event: PaymentEvent = JSON.parse(rawBody)
  if (!verifySignature(JSON.stringify(event), signature)) {
    throw new Error('bad signature')
  }
  if (processed.has(event.id)) return
  processed.add(event.id)

  const delta = event.type === 'payment.succeeded' ? event.amount : -event.amount
  await credit(event.accountId, delta as Cents)
}`,
  criteria: 'JSON.parse returns any so the PaymentEvent annotation is an unchecked assertion and brands are applied without validation (parse as unknown and validate with a schema such as zod, mint brands only in a validating constructor), signature verified over re-serialized JSON instead of the raw body so valid signatures can fail or key order differs (verify rawBody first with timing-safe compare), event id marked processed before credit succeeds so a failed credit is skipped on retry, in-memory Set is lost on restart and not shared across instances (unique constraint or idempotency table in the same transaction as the balance change), every non-succeeded type is treated as a refund, currency never checked, amount could be string, float or negative, rank money-moving bugs first'
},
{
  level: 'Hard',
  titleVi: 'Tìm kiếm sản phẩm với timeout',
  titleEn: 'Search Timeout and Abort',
  lang: 'JavaScript',
  topic: 'AbortSignal',
  requirements: 'A search request is cancelled when the caller signal aborts or after 5 seconds, whichever happens first. Timing out must actually cancel the network request and leave no timers or listeners behind. Callers must be able to tell a timeout apart from a user cancellation, and only a timeout or a real failure shows an error. Queries can contain any characters, including ampersands, plus signs and hashes. Non-2xx responses are failures.',
  requirementsVi: 'Request tìm kiếm bị hủy khi signal của caller abort hoặc sau 5 giây, tùy điều nào xảy ra trước. Timeout phải thực sự hủy network request và không để lại timer hay listener nào. Caller phải phân biệt được timeout với việc người dùng hủy, và chỉ timeout hoặc lỗi thật mới hiển thị error. Query có thể chứa bất kỳ ký tự nào, kể cả dấu ampersand, dấu cộng và dấu thăng. Response không phải 2xx là thất bại.',
  code: `export async function searchProducts(query, { signal } = {}) {
  const controller = new AbortController()
  signal?.addEventListener('abort', () => controller.abort())

  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('timeout')), 5000))

  const request = fetch('/api/search?q=' + query, { signal: controller.signal })
    .then(res => res.json())

  return Promise.race([request, timeout])
}

let current
export function onSearchInput(text, render, showError) {
  current?.abort()
  current = new AbortController()
  searchProducts(text, { signal: current.signal })
    .then(render)
    .catch(err => {
      if (err.name !== 'AbortError') showError(err)
    })
}`,
  criteria: 'Promise.race leaves the losing fetch running after timeout because the controller is never aborted, the setTimeout is never cleared so every search leaves a pending timer and a rejected promise that becomes an unhandled rejection when fetch wins, abort listener added to the caller signal without once or removal leaks and an already-aborted signal is ignored, replace all of it with AbortSignal.any([signal, AbortSignal.timeout(5000)]) and distinguish TimeoutError from AbortError via err.name or signal.reason, query not encoded (URLSearchParams or encodeURIComponent), res.ok not checked, discuss browser support fallback for AbortSignal.any'
},
{
  level: 'Hard',
  titleVi: 'Gom lô request người dùng',
  titleEn: 'Batched User Loader',
  lang: 'JavaScript',
  topic: 'Promise.withResolvers',
  requirements: 'Calls to load issued during the same synchronous turn are sent as one fetchUsers request with at most 100 unique IDs. The API returns found users in any order and omits IDs that do not exist. Each load promise resolves to its own user or null when missing, and rejects if its batch request fails. Every promise must settle, including loads requested while a previous batch is still in flight.',
  requirementsVi: 'Các lời gọi load phát sinh trong cùng một lượt đồng bộ được gửi thành một request fetchUsers với tối đa 100 ID duy nhất. API trả về các user tìm thấy theo thứ tự bất kỳ và bỏ qua những ID không tồn tại. Mỗi promise của load resolve thành đúng user của nó hoặc null khi không có, và reject nếu request của batch đó thất bại. Mọi promise đều phải settle, kể cả các load được yêu cầu trong khi batch trước vẫn đang chạy.',
  code: `export function createUserLoader(fetchUsers) {
  let queue = []

  return function load(id) {
    const { promise, resolve, reject } = Promise.withResolvers()
    queue.push({ id, resolve, reject })

    if (queue.length === 1) {
      setTimeout(async () => {
        const users = await fetchUsers(queue.map(q => q.id))
        queue.forEach((q, i) => q.resolve(users[i]))
        queue = []
      }, 0)
    }
    return promise
  }
}`,
  criteria: 'Loads that arrive while fetchUsers is awaited are pushed into the same array, never trigger a new timer and are wiped by queue = [] so their promises hang forever (swap the queue into a local batch before awaiting), a rejected fetchUsers inside the async timer callback is an unhandled rejection and leaves every promise pending (try/catch and reject each entry), results matched by index although the API reorders and omits users so callers receive the wrong user (index by id in a Map, resolve null when missing), duplicate IDs not deduplicated and no 100-ID chunking, mention queueMicrotask versus setTimeout trade-off and privacy impact of returning another user'
},
{
  level: 'Hard',
  titleVi: 'Lưu tùy chọn người dùng bằng deep merge',
  titleEn: 'Preferences Deep Merge',
  lang: 'JavaScript',
  topic: 'Prototype pollution',
  requirements: 'Users can PATCH their preferences with a partial JSON body. Only the theme, locale and notifications fields with their documented value types may be changed, and anything else is rejected with 400. Arrays in a patch replace the stored value rather than being merged by index. First-time users start from the defaults, and one user must never affect another user or the defaults.',
  requirementsVi: 'Người dùng có thể PATCH preferences của mình bằng một JSON body một phần. Chỉ các field theme, locale và notifications với đúng kiểu giá trị đã được document mới được thay đổi, mọi thứ khác bị từ chối với 400. Mảng trong patch thay thế giá trị đang lưu thay vì được merge theo index. Người dùng lần đầu bắt đầu từ defaults, và một người dùng không bao giờ được ảnh hưởng đến người dùng khác hay đến defaults.',
  code: `// Auth middleware populates req.user.id. Preferences are JSON objects.
import { app } from './server.js'
import { db } from './preferences.js' // getPreferences(userId), savePreferences(userId, prefs)

function isObject(v) {
  return typeof v === 'object' && v !== null
}

export function deepMerge(target, source) {
  for (const key in source) {
    if (isObject(source[key])) {
      if (!target[key]) target[key] = {}
      deepMerge(target[key], source[key])
    } else {
      target[key] = source[key]
    }
  }
  return target
}

const DEFAULTS = {
  theme: 'light',
  locale: 'en-US',
  notifications: { email: true, sms: false, quietHours: [22, 7] },
}

app.patch('/api/preferences', async (req, res) => {
  const current = await db.getPreferences(req.user.id)
  const merged = deepMerge(current ?? DEFAULTS, req.body)
  await db.savePreferences(req.user.id, merged)
  res.json(merged)
})`,
  criteria: 'JSON body with __proto__ (own key after JSON.parse) or constructor.prototype is walked by for...in and merged into Object.prototype, polluting every object in the process (skip __proto__/constructor/prototype, use Object.hasOwn, null-prototype targets or schema validation), no allowlist so arbitrary keys like role or huge payloads are stored, DEFAULTS object is mutated for the first new user and leaks their settings to all later new users (structuredClone defaults), arrays merged by index instead of replaced, nested defaults shared by reference, rank prototype pollution as critical with possible privilege escalation or DoS'
},
{
  level: 'Hard',
  titleVi: 'Lịch thanh toán định kỳ',
  titleEn: 'Monthly Billing Schedule',
  lang: 'TypeScript',
  topic: 'Dates and time zones',
  requirements: 'A plan bills monthly on anchorDay, a day of month from 1 to 31. When a month is shorter than anchorDay, the bill falls on the last day of that month and the next month returns to anchorDay. Billing happens at 09:00 in the customer timeZone, including across daylight saving changes. Schedule entries are the customer-local calendar dates in YYYY-MM-DD format, and start dates arrive as YYYY-MM-DD strings.',
  requirementsVi: 'Một plan thanh toán hàng tháng vào anchorDay, là một ngày trong tháng từ 1 đến 31. Khi một tháng ngắn hơn anchorDay, hóa đơn rơi vào ngày cuối cùng của tháng đó và tháng tiếp theo quay lại anchorDay. Việc thanh toán diễn ra lúc 09:00 theo timeZone của khách hàng, kể cả khi đổi giờ mùa hè. Các mục trong lịch là ngày theo lịch địa phương của khách hàng ở định dạng YYYY-MM-DD, và ngày bắt đầu được truyền vào dưới dạng chuỗi YYYY-MM-DD.',
  code: `type Plan = { anchorDay: number; timeZone: string }

export function parseStartDate(input: string): Date {
  const [y, m, d] = input.split('-').map(Number)
  return new Date(y, m, d)
}

export function nextBillingDate(plan: Plan, from: Date): Date {
  const next = new Date(from)
  next.setMonth(next.getMonth() + 1)
  next.setDate(plan.anchorDay)
  next.setHours(9, 0, 0, 0)
  return next
}

export function billingSchedule(plan: Plan, start: Date, count: number): string[] {
  const dates: string[] = []
  let cursor = start
  for (let i = 0; i < count; i++) {
    cursor = nextBillingDate(plan, cursor)
    dates.push(cursor.toISOString().slice(0, 10))
  }
  return dates
}`,
  criteria: 'new Date(y, m, d) treats the month as 0-based so every start date is shifted a month, setMonth on the 31st overflows (Jan 31 becomes Mar 3) and skips February, setDate(31) in a 30-day month rolls into the next month instead of clamping to the last day, setHours uses the server time zone instead of plan.timeZone, toISOString().slice gives the UTC date which can differ from the customer-local date, input not validated, propose Temporal.PlainDate with overflow constrain plus ZonedDateTime for 09:00 in the zone (noting Temporal support caveats or a library like date-fns-tz as fallback), test Jan 31, leap years and DST transition days'
},
{
  level: 'Hard',
  titleVi: 'Phân trang hóa đơn bằng async generator',
  titleEn: 'Invoice Export Pagination',
  lang: 'JavaScript',
  topic: 'Async iterators',
  requirements: 'Each export session must be closed exactly once, including when a consumer stops early or an error is thrown. Invoices can be created while an export is running, and the export must never skip or duplicate an invoice, so pages are walked with the server cursor nextCursor. firstOverdue returns at most n open invoices whose due date is before now, and returns an empty array when n is 0. exportCsv returns the CSV for all given customers with at most 3 exports running concurrently.',
  requirementsVi: 'Mỗi export session phải được đóng đúng một lần, kể cả khi consumer dừng sớm hoặc có lỗi được throw. Hóa đơn có thể được tạo trong khi export đang chạy, và export không bao giờ được bỏ sót hay lặp lại hóa đơn nào, nên các trang được duyệt bằng server cursor nextCursor. firstOverdue trả về tối đa n hóa đơn open có due date trước hiện tại, và trả về mảng rỗng khi n bằng 0. exportCsv trả về CSV cho tất cả các customer được truyền vào với tối đa 3 export chạy đồng thời.',
  code: `export async function* listInvoices(api, customerId) {
  let page = 1
  const session = await api.openExport(customerId)
  while (true) {
    const res = await session.fetchPage({ page })
    for (const inv of res.items) yield inv
    if (res.items.length < res.pageSize) break
    page++
  }
  await session.close()
}

export async function firstOverdue(api, customerId, n) {
  const found = []
  for await (const inv of listInvoices(api, customerId)) {
    if (inv.status === 'open' && new Date(inv.dueDate) < Date.now()) found.push(inv)
    if (found.length === n) return found
  }
  return found
}

export async function exportCsv(api, customerIds) {
  const rows = []
  customerIds.forEach(async id => {
    for await (const inv of listInvoices(api, id)) {
      rows.push([id, inv.number, inv.totalCents].join(','))
    }
  })
  return rows.join('\\n')
}`,
  criteria: 'session.close is after the loop instead of in try/finally so early return in firstOverdue (which calls the generator return method) and thrown errors leak sessions, page-number pagination skips or duplicates rows when invoices are inserted mid-export (pass nextCursor and stop when it is absent), n of 0 never matches the length check after push so all overdue invoices are returned (check before iterating), async forEach means exportCsv returns before any rows are collected, no concurrency limit of 3 (worker pool or p-limit style), CSV fields not escaped, date-only dueDate parsed as UTC midnight, discuss resource exhaustion on the export service'
},
{
  level: 'Hard',
  titleVi: 'Widget doanh thu',
  titleEn: 'Revenue Widget',
  lang: 'JavaScript',
  topic: 'Memory leaks',
  requirements: 'Dashboards create and destroy many RevenueWidget instances during a long session without reloading the page. After destroy, a widget must hold no listeners, subscriptions or timers, and nothing may keep its element or data alive. Row names come from customer-entered data. Amounts are integer cents and are formatted in the user locale and the store currency, re-rendering on resize at most once per animation frame.',
  requirementsVi: 'Dashboard tạo và hủy rất nhiều instance RevenueWidget trong một session dài mà không reload trang. Sau khi destroy, widget không được giữ listener, subscription hay timer nào, và không gì được giữ element hoặc dữ liệu của nó tồn tại. Tên các dòng đến từ dữ liệu do khách hàng nhập. Số tiền là cents nguyên và được định dạng theo locale của người dùng và currency của store, render lại khi resize tối đa một lần mỗi animation frame.',
  code: `const formatters = new Map()
const widgetData = new Map()

function formatter(locale, currency) {
  const key = locale + '|' + currency
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat(locale, { style: 'currency', currency }))
  }
  return formatters.get(key)
}

export class RevenueWidget {
  constructor(el, store) {
    this.el = el
    this.store = store
    widgetData.set(el, { rows: [] })
    window.addEventListener('resize', () => this.render())
    store.subscribe(rows => {
      widgetData.get(this.el).rows = rows
      this.render()
    })
    this.timer = setInterval(() => store.refresh(), 30000)
  }

  render() {
    const { rows } = widgetData.get(this.el)
    const fmt = formatter(navigator.language, this.store.currency)
    this.el.innerHTML = rows
      .map(r => '<li>' + r.name + ': ' + fmt.format(r.cents / 100) + '</li>')
      .join('')
  }

  destroy() {
    this.el.remove()
    clearInterval(this.timer)
  }
}`,
  criteria: 'Anonymous resize listener is never removed and keeps the widget alive (store handler or use AbortController signal), store subscription never unsubscribed so the store retains the closure, the widget and the detached element and may render after destroy, widgetData Map keyed by element keeps detached DOM and rows alive forever (WeakMap or instance field), innerHTML with customer-entered r.name is stored XSS (textContent or createElement), resize render not throttled (requestAnimationFrame), cents/100 fine for display but note currencies with other minor units, explain how to verify with heap snapshots, note the formatter cache is bounded and acceptable'
},
{
  level: 'Hard',
  titleVi: 'Thông điệp đa ngôn ngữ và số nhiều',
  titleEn: 'Localized Plurals and Names',
  lang: 'TypeScript',
  topic: 'Intl and i18n',
  requirements: 'Plural messages must pick the correct CLDR plural category for the locale, including the few and many forms in Polish. Counts are shown with locale number formatting. Unsupported locales and regional variants such as en-GB fall back to their base language and then to en, without throwing. Names are user input and must appear verbatim in messages whatever characters they contain. Truncated names keep at most max user-perceived characters including the ellipsis and never split an emoji or accented letter.',
  requirementsVi: 'Thông điệp số nhiều phải chọn đúng CLDR plural category cho locale, kể cả các dạng few và many trong tiếng Ba Lan. Số đếm được hiển thị với định dạng số theo locale. Các locale không hỗ trợ và biến thể vùng như en-GB fallback về ngôn ngữ gốc rồi về en, mà không throw. Tên là input của người dùng và phải xuất hiện nguyên văn trong thông điệp dù chứa bất kỳ ký tự nào. Tên bị cắt ngắn giữ tối đa max ký tự mà người dùng nhìn thấy kể cả dấu ba chấm và không bao giờ cắt đôi một emoji hay chữ có dấu.',
  code: `const messages = {
  en: {
    cartItems: { one: '{count} item', other: '{count} items' },
    greeting: 'Hi {name}',
  },
  pl: {
    cartItems: { one: '{count} produkt', few: '{count} produkty', many: '{count} produktów', other: '{count} produktu' },
    greeting: 'Cześć {name}',
  },
} as const

type Locale = keyof typeof messages

export function cartLabel(locale: Locale, count: number): string {
  const forms: Record<string, string> = messages[locale].cartItems
  const form = count === 1 ? 'one' : 'other'
  return forms[form].replace('{count}', String(count))
}

export function greet(locale: string, name: string): string {
  const template = (messages as any)[locale].greeting
  return template.replace('{name}', name)
}

export function truncateName(name: string, max: number): string {
  return name.length > max ? name.slice(0, max - 1) + '…' : name
}`,
  criteria: 'Hardcoded one/other ignores Polish few and many (use new Intl.PluralRules(locale).select(count) and fall back to other), count not formatted with Intl.NumberFormat, greet indexes with an unchecked string via as any so en-GB or unknown locales throw (resolve with Intl.getCanonicalLocales/base language fallback chain and narrow to Locale), String.replace treats $& and $1 style sequences in the user name as replacement patterns (use a replacer function or replaceAll with function), truncateName counts UTF-16 code units and splits surrogate pairs and combining marks (Intl.Segmenter with granularity grapheme), Record<string, string> widening discards key safety, suggest tests with Polish counts 2, 5, 22 and emoji names'
},
{
  level: 'Hard',
  titleVi: 'Tính báo cáo trong Web Worker',
  titleEn: 'Analytics Worker Messaging',
  lang: 'JavaScript',
  topic: 'Web Workers',
  requirements: 'The encoded event buffer is around 50 MB and must reach the worker without being copied on the main thread. Reports may be requested concurrently from different panels, and each caller must receive its own result. Worker errors and messages that fail to deserialize must reject the corresponding request instead of hanging. The report threshold is a Money value and the result label is formatted in its currency, and events from country XX are excluded.',
  requirementsVi: 'Buffer event đã encode khoảng 50 MB và phải được chuyển đến worker mà không bị copy trên main thread. Báo cáo có thể được yêu cầu đồng thời từ nhiều panel khác nhau, và mỗi caller phải nhận đúng kết quả của mình. Lỗi của worker và message không deserialize được phải reject request tương ứng thay vì treo. Ngưỡng báo cáo là một giá trị Money và label kết quả được định dạng theo currency của nó, và event từ country XX bị loại ra.',
  code: `const encodeEvents = events => new TextEncoder().encode(JSON.stringify(events)).buffer

export class Money {
  constructor(cents, currency) { this.cents = cents; this.currency = currency }
  format() {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: this.currency })
      .format(this.cents / 100)
  }
}

const worker = new Worker('/analytics-worker.js', { type: 'module' })
let pending = null

export function computeReport(events, onDone) {
  const buffer = encodeEvents(events)
  pending = onDone
  worker.postMessage({
    buffer,
    threshold: new Money(5000, 'USD'),
    filter: e => e.country !== 'XX',
  })
  worker.onmessage = e => {
    pending(e.data)
    pending = null
  }
}

// analytics-worker.js
const decodeEvents = buffer => JSON.parse(new TextDecoder().decode(buffer))
self.onmessage = e => {
  const { buffer, threshold, filter } = e.data
  const rows = decodeEvents(buffer).filter(filter)
  const big = rows.filter(r => r.cents >= threshold.cents)
  self.postMessage({ count: big.length, label: threshold.format(), rows: big })
}`,
  criteria: 'Functions are not structured-cloneable so postMessage throws DataCloneError for filter (send a plain predicate description such as excludedCountries and apply it in the worker), class prototypes are dropped so threshold.format is not a function in the worker (send plain data and rehydrate or format with Intl there), buffer is copied rather than transferred (pass [buffer] as transfer list and note the buffer becomes detached on the main thread), single shared pending callback and onmessage are overwritten by concurrent requests so results go to the wrong panel (request ids with a Map of resolvers or a MessageChannel per call), no onerror or onmessageerror handling so requests hang, returning every matching row copies data back unnecessarily, propose a Promise-based API'
},
{
  level: 'Hard',
  titleVi: 'Kiểu dữ liệu kênh thông báo',
  titleEn: 'Notification Channel Typing',
  lang: 'TypeScript',
  topic: 'Variance and type guards',
  requirements: 'Accounts have channels of kind email, sms or push, and each SMS channel carries an e164 phone number. SMS sending targets only sms channels, and email sending targets only verified email channels. When an account has no channels, a fallback to the primary email is used for that send only and must not be stored on the account. Callers pass account data straight from a shared cache, so these functions must never mutate their inputs.',
  requirementsVi: 'Account có các channel loại email, sms hoặc push, và mỗi channel SMS mang một số điện thoại e164. Việc gửi SMS chỉ nhắm đến các channel sms, và gửi email chỉ nhắm đến các channel email đã verified. Khi account không có channel nào, fallback về email chính chỉ được dùng cho lần gửi đó và không được lưu vào account. Caller truyền dữ liệu account trực tiếp từ một cache dùng chung, nên các hàm này không bao giờ được mutate input.',
  code: `interface Channel { kind: 'email' | 'sms' | 'push'; target: string }
interface EmailChannel extends Channel { kind: 'email'; verified: boolean }
interface SmsChannel extends Channel { kind: 'sms'; e164: string }

type Account = { primaryEmail: string; channels: Channel[]; smsChannels: SmsChannel[] }

function isSms(c: Channel): c is SmsChannel {
  return c.kind !== 'email'
}

function withFallback(channels: Channel[], email: string): Channel[] {
  if (channels.length === 0) channels.push({ kind: 'email', target: email })
  return channels
}

export function smsTargets(account: Account): string[] {
  const all = withFallback(account.smsChannels, account.primaryEmail)
  return all.filter(isSms).map(c => c.e164)
}

export function emailTargets(account: Account): string[] {
  const all = withFallback(account.channels, account.primaryEmail)
  return (all as EmailChannel[])
    .filter(c => c.verified || all.length === 1)
    .map(c => c.target)
}`,
  criteria: 'Mutable arrays are covariant in TypeScript so SmsChannel[] is accepted as Channel[] and withFallback pushes an email channel into smsChannels, corrupting the cached account and breaking the SmsChannel[] type at runtime (take readonly Channel[] and return a new array), the fallback is persisted on the shared account for every later send, isSms is an unchecked predicate that also classifies push channels as SMS so e164 is undefined (check kind === sms, ideally a discriminated union instead of extends), as EmailChannel[] cast lets sms/push channels through and the all.length === 1 shortcut sends to a single unverified channel of any kind (narrow with a kind check and verified), mention compile-time readonly as the fix for variance holes and test with push-only and empty accounts'
},
]
