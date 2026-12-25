module.exports = [
{
  level: 'Medium',
  titleVi: 'Trang bài viết blog',
  titleEn: 'Blog Post Page',
  lang: 'Next.js · TypeScript',
  topic: 'Async Request APIs',
  requirements: 'The page renders a blog post for the slug in the URL and runs on Next.js 16. The browser tab title must be the post title, not the raw slug. Unknown slugs must render the 404 page instead of a server error. The comment list starts at page 1 when the page query is missing or invalid.',
  requirementsVi: 'Trang hiển thị bài blog theo slug trên URL và chạy trên Next.js 16. Tiêu đề tab trình duyệt phải là tiêu đề bài viết, không phải slug thô. Slug không tồn tại phải hiển thị trang 404 thay vì lỗi server. Danh sách bình luận bắt đầu từ trang 1 khi query page bị thiếu hoặc không hợp lệ.',
  code: `// app/blog/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { getPost } from '@/lib/posts'
import { Comments } from './Comments'

type Props = {
  params: { slug: string }
  searchParams: { page?: string }
}

export function generateMetadata({ params }: Props) {
  return { title: params.slug }
}

export default async function PostPage({ params, searchParams }: Props) {
  const { slug } = params
  const page = Number(searchParams.page)
  const post = await getPost(slug)

  return (
    <article>
      <h1>{post.title}</h1>
      <div>{post.body}</div>
      <Comments postId={post.id} page={page} />
    </article>
  )
}`,
  criteria: 'Type params and searchParams as Promise and await them (sync access removed in Next 16, codemod available), make generateMetadata async and await params, metadata title uses fetched post title (dedupe getPost with React cache), call notFound() when post is null in page and metadata, default page to 1 for missing/NaN/negative/fractional values, mention production impact (runtime error or 500 on every post, wrong SEO titles)'
},
{
  level: 'Medium',
  titleVi: 'Trang chi tiết đơn hàng',
  titleEn: 'Order Detail Page',
  lang: 'Next.js · TypeScript',
  topic: 'Navigation Errors',
  requirements: 'Signed-out visitors must be redirected to /login. Customers can only view their own orders. Missing orders and orders owned by someone else must show the 404 page. Unexpected failures are logged and shown through the route error boundary with an error status.',
  requirementsVi: 'Người dùng chưa đăng nhập phải được redirect về /login. Khách hàng chỉ được xem đơn hàng của chính mình. Đơn hàng không tồn tại và đơn hàng của người khác phải hiển thị trang 404. Lỗi bất ngờ được log lại và hiển thị qua route error boundary với mã lỗi phù hợp.',
  code: `// app/orders/[id]/page.tsx
import { notFound, redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { getOrder } from '@/lib/orders'
import { logger } from '@/lib/logger'
import { OrderDetails } from './OrderDetails'

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  try {
    const session = await getSession()
    if (!session) redirect('/login')
    const order = await getOrder(id)
    if (!order) notFound()
    return <OrderDetails order={order} />
  } catch (err) {
    logger.error('order page failed', err)
    return <p>Something went wrong. Please try again.</p>
  }
}`,
  criteria: 'Explain redirect()/notFound() work by throwing special errors that the catch swallows so login redirect and 404 never happen, move them outside try or use unstable_rethrow, add ownership check (order.userId === session.userId) returning notFound to avoid IDOR and not leak existence, prioritize IDOR as security issue, let unexpected errors propagate to error.tsx instead of rendering a 200 fallback, keep logging, mention edge case of expired session'
},
{
  level: 'Medium',
  titleVi: 'Lỗi hydration khi hiển thị thời gian',
  titleEn: 'Comment Timestamp Hydration',
  lang: 'Next.js · React',
  topic: 'Hydration',
  requirements: 'The comment header is server-rendered and then hydrated on the client. It shows the author, a relative time such as 5 minutes ago, and the exact date in Vietnam time. The exact date is linked to the author name for screen readers. Hydration must produce no mismatch warnings and no visible flicker of the author name.',
  requirementsVi: 'Phần đầu bình luận được render trên server rồi hydrate trên client. Nó hiển thị tác giả, thời gian tương đối như 5 minutes ago, và ngày giờ chính xác theo giờ Việt Nam. Ngày giờ chính xác được liên kết với tên tác giả cho screen reader. Hydration không được sinh ra cảnh báo mismatch và tên tác giả không được nhấp nháy.',
  code: `'use client'
import { useState } from 'react'

type Props = { postedAt: string; author: string }

export function CommentMeta({ postedAt, author }: Props) {
  const [id] = useState(() => 'tip-' + Math.random().toString(36).slice(2))
  const posted = new Date(postedAt)
  const minutes = Math.round((Date.now() - posted.getTime()) / 60000)

  return (
    <div suppressHydrationWarning>
      <span aria-describedby={id}>{author}</span>
      <span> · {minutes} minutes ago</span>
      <time id={id} dateTime={postedAt}>
        {posted.toLocaleString()}
      </time>
    </div>
  )
}`,
  criteria: 'Math.random id differs between server and client so aria-describedby breaks, use useId, Date.now relative time differs between server render and hydration so compute after mount (useEffect state) or render a stable server value then update, toLocaleString depends on server/browser locale and timezone so use Intl.DateTimeFormat with fixed locale and timeZone Asia/Ho_Chi_Minh, suppressHydrationWarning only applies one level deep and hides real bugs so remove it, mention invalid postedAt edge case'
},
{
  level: 'Medium',
  titleVi: 'Widget thời tiết',
  titleEn: 'Weather Widget',
  lang: 'Next.js · React',
  topic: 'Environment Variables',
  requirements: 'The weather provider key is a paid secret and must never reach the browser. The widget shows the current temperature for the selected city and updates when the city changes. City names with spaces or accents such as São Paulo or Hồ Chí Minh must work. Provider errors show a friendly message instead of crashing.',
  requirementsVi: 'Khóa của nhà cung cấp thời tiết là bí mật trả phí và không bao giờ được tới trình duyệt. Widget hiển thị nhiệt độ hiện tại của thành phố được chọn và cập nhật khi đổi thành phố. Tên thành phố có khoảng trắng hoặc dấu như São Paulo hay Hồ Chí Minh phải hoạt động. Lỗi từ nhà cung cấp hiển thị thông báo thân thiện thay vì làm crash.',
  code: `// .env.local
// NEXT_PUBLIC_WEATHER_KEY=wk_live_8f2c91...

// app/weather/WeatherWidget.tsx
'use client'
import { useEffect, useState } from 'react'

export function WeatherWidget({ city }: { city: string }) {
  const [temp, setTemp] = useState<number | null>(null)

  useEffect(() => {
    fetch(
      'https://api.weather.example/v1/current?q=' + city +
        '&key=' + process.env.NEXT_PUBLIC_WEATHER_KEY
    )
      .then(r => r.json())
      .then(d => setTemp(d.main.temp))
  }, [])

  return <p>{temp === null ? 'Loading…' : temp + '°C'}</p>
}`,
  criteria: 'NEXT_PUBLIC_ vars are inlined into the client bundle at build time so the key is exposed, rotate the key, move the provider call server-side (Server Component, route handler or server action) with a non-public env var and server-only, encodeURIComponent or URLSearchParams for city, add city to effect deps with abort/ignore flag for races, check res.ok and catch errors to show a friendly message, prioritize the secret leak first'
},
{
  level: 'Medium',
  titleVi: 'Bộ lọc tìm kiếm sản phẩm',
  titleEn: 'Product Search Filters',
  lang: 'Next.js · React',
  topic: 'Routing',
  requirements: 'The search page is statically prerendered and the result list must appear in the initial HTML. Users filter results by sort order without losing their search query or other filters. Changing the sort order returns to the first page of results. The sort control must be usable with keyboard and screen readers.',
  requirementsVi: 'Trang tìm kiếm được prerender tĩnh và danh sách kết quả phải có trong HTML ban đầu. Người dùng lọc theo thứ tự sắp xếp mà không mất từ khóa tìm kiếm hoặc các bộ lọc khác. Đổi thứ tự sắp xếp sẽ quay về trang kết quả đầu tiên. Ô chọn sắp xếp phải dùng được bằng bàn phím và screen reader.',
  code: `// app/search/page.tsx
import { SearchFilters } from './SearchFilters'
import { Results } from './Results'

export default function SearchPage() {
  return (
    <main>
      <SearchFilters />
      <Results />
    </main>
  )
}

// app/search/SearchFilters.tsx
'use client'
import { useRouter, useSearchParams } from 'next/navigation'

export function SearchFilters() {
  const params = useSearchParams()
  const router = useRouter()
  const sort = params.get('sort') ?? 'relevance'

  return (
    <select
      value={sort}
      onChange={e => router.push('/search?sort=' + e.target.value)}
    >
      <option value="relevance">Relevance</option>
      <option value="price">Price</option>
      <option value="newest">Newest</option>
    </select>
  )
}`,
  criteria: 'useSearchParams in a statically rendered route without a Suspense boundary forces client-side rendering up to the nearest Suspense (build error missing-suspense-with-csr-bailout), wrap SearchFilters in Suspense with a fallback so Results stay in the HTML, build the URL from new URLSearchParams(params) to keep q and other filters while setting sort and deleting page, consider router.replace and usePathname, add a visible label or aria-label linked to the select'
},
{
  level: 'Medium',
  titleVi: 'Luồng quay lại sau đăng nhập',
  titleEn: 'Login Return Flow',
  lang: 'Next.js · TypeScript',
  topic: 'Server Actions',
  requirements: 'After a successful login the user returns to the page given in the hidden next field, or /dashboard by default. Only pages on our own site are valid return targets. The session cookie must not be readable by JavaScript and must only be sent over HTTPS. A failed login shows a generic error that does not reveal whether the email exists.',
  requirementsVi: 'Sau khi đăng nhập thành công người dùng quay lại trang trong trường ẩn next, hoặc /dashboard theo mặc định. Chỉ các trang trên chính site của chúng ta mới là đích quay lại hợp lệ. Session cookie không được để JavaScript đọc và chỉ được gửi qua HTTPS. Đăng nhập thất bại hiển thị lỗi chung chung, không tiết lộ email có tồn tại hay không.',
  code: `// app/login/actions.ts
'use server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { verifyCredentials, createSession } from '@/lib/auth'

export async function login(formData: FormData) {
  const email = String(formData.get('email'))
  const password = String(formData.get('password'))
  const next = String(formData.get('next') ?? '/dashboard')

  const user = await verifyCredentials(email, password)
  if (!user) {
    redirect('/login?error=Wrong+password+for+' + email)
  }

  const token = await createSession(user.id)
  cookies().set('session', token)
  redirect(next)
}`,
  criteria: 'Open redirect via next (https://evil.com, //evil.com, /\\\\evil.com) enables phishing, allow only same-origin relative paths starting with a single slash (parse with new URL against own origin and compare origin), cookies() is async in Next 15+ so await it, set httpOnly, secure, sameSite lax, path and maxAge on the session cookie, failed-login message enables user enumeration and reflects unencoded input so use a generic error code, mention validating email/password presence and rate limiting'
},
{
  level: 'Medium',
  titleVi: 'Trang dashboard tài khoản',
  titleEn: 'Account Dashboard Page',
  lang: 'Next.js · TypeScript',
  topic: 'Data Fetching',
  requirements: 'Each data call takes 200 to 800 ms and only needs the user ID. The header and project list should appear as soon as possible. Usage statistics are slow and optional, so the chart may stream in later behind a skeleton. If usage statistics fail, the rest of the dashboard must still render. Signed-out visitors are redirected to /login.',
  requirementsVi: 'Mỗi lời gọi dữ liệu mất 200 đến 800 ms và chỉ cần user ID. Header và danh sách dự án nên xuất hiện càng sớm càng tốt. Thống kê sử dụng chậm và không bắt buộc, nên biểu đồ có thể stream vào sau phía sau một skeleton. Nếu thống kê sử dụng lỗi, phần còn lại của dashboard vẫn phải render. Người dùng chưa đăng nhập được redirect về /login.',
  code: `// app/dashboard/page.tsx
import { getUser, getProjects, getNotifications, getUsageStats } from '@/lib/data'
import { Header, ProjectList, UsageChart } from './components'

export default async function Dashboard() {
  const user = await getUser()
  const projects = await getProjects(user.id)
  const notifications = await getNotifications(user.id)
  const stats = await getUsageStats(user.id)

  return (
    <div>
      <Header
        user={user}
        unread={notifications.filter(n => !n.read).length}
      />
      <ProjectList projects={projects} />
      <UsageChart stats={stats} />
    </div>
  )
}`,
  criteria: 'Sequential awaits create a waterfall (up to about 3.2s), after getUser run projects and notifications with Promise.all, move stats into its own async server component wrapped in Suspense with a skeleton so it streams, isolate stats failure with an error boundary or try/catch returning a fallback, handle null user with redirect(/login) before using user.id, mention loading.tsx or Suspense trade-offs and that Promise.all rejects fast'
},
{
  level: 'Medium',
  titleVi: 'Phần hero trang marketing',
  titleEn: 'Marketing Hero Section',
  lang: 'Next.js · React',
  topic: 'Image Optimization',
  requirements: 'The hero image is the largest element above the fold and drives the Largest Contentful Paint score. It spans the full viewport width on mobile and half the width on desktop. Gallery thumbnails come from the same CDN, must be optimized and must not cause layout shift. Every product image must be described for screen reader users.',
  requirementsVi: 'Ảnh hero là phần tử lớn nhất phía trên màn hình đầu tiên và quyết định điểm Largest Contentful Paint. Ảnh chiếm toàn bộ chiều rộng viewport trên mobile và một nửa trên desktop. Ảnh thumbnail của gallery đến từ cùng CDN, phải được tối ưu và không được gây layout shift. Mọi ảnh sản phẩm phải được mô tả cho người dùng screen reader.',
  code: `// app/products/[id]/Hero.tsx
import Image from 'next/image'

type Product = { name: string; imageUrl: string; gallery: string[] }

export function Hero({ product }: { product: Product }) {
  return (
    <section className="hero">
      <Image src={product.imageUrl} alt="" fill loading="lazy" />
      <h1>{product.name}</h1>
      <div className="gallery">
        {product.gallery.map(url => (
          <img key={url} src={url} />
        ))}
      </div>
    </section>
  )
}

// next.config.ts
const nextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
}
export { nextConfig }`,
  criteria: 'Hero must not be lazy, use priority (or preload in Next 16) / fetchPriority high, add sizes="(min-width: 1024px) 50vw, 100vw" because fill without sizes assumes 100vw and downloads oversized images, fill needs a positioned parent with dimensions, meaningful alt text for hero, gallery should use next/image with width/height and alt to avoid CLS, wildcard remotePatterns turns the optimizer into an open proxy so restrict to the CDN hostname'
},
{
  level: 'Hard',
  titleVi: 'Server Action quản lý bài viết',
  titleEn: 'Blog Post Server Actions',
  lang: 'Next.js · TypeScript',
  topic: 'Server Actions',
  requirements: 'Only signed-in authors can edit or delete their own posts, and editors can manage any post. Only editors may publish or unpublish a post. Titles are 1 to 120 characters and bodies are at most 20,000 characters. After a change the post list and the post page must both show fresh data. Deleting a post sends the user back to the post list.',
  requirementsVi: 'Chỉ tác giả đã đăng nhập mới được sửa hoặc xóa bài của chính mình, còn editor được quản lý mọi bài. Chỉ editor mới được publish hoặc unpublish bài viết. Tiêu đề dài 1 đến 120 ký tự và nội dung tối đa 20,000 ký tự. Sau khi thay đổi, cả danh sách bài viết và trang bài viết đều phải hiển thị dữ liệu mới. Xóa bài viết sẽ đưa người dùng về danh sách bài viết.',
  code: `// app/posts/[id]/edit/actions.ts
'use server'
import { db } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

type UpdatePostInput = {
  id: string
  title: string
  body: string
  published: boolean
}

export async function updatePost(input: UpdatePostInput) {
  await db.post.update({ where: { id: input.id }, data: input })
  revalidatePath('/posts')
  redirect('/posts/' + input.id)
}

export async function deletePost(id: string) {
  await db.post.delete({ where: { id } })
  revalidatePath('/posts/' + id)
}

// app/posts/[id]/edit/EditForm.tsx
'use client'
import * as actions from './actions'

type Post = { id: string; title: string; body: string; published: boolean }

export function EditForm({ post }: { post: Post }) {
  return (
    <form action={async fd => {
      await actions.updatePost({ ...post, title: String(fd.get('title')), body: String(fd.get('body')) })
    }}>
      <input name="title" defaultValue={post.title} />
      <textarea name="body" defaultValue={post.body} />
      <button>Save</button>
      <button type="button" onClick={() => actions.deletePost(post.id)}>Delete</button>
    </form>
  )
}`,
  criteria: 'Server Actions are public POST endpoints callable with any arguments, so re-authenticate inside each action, authorize ownership or editor role before update/delete (IDOR), TS types are not enforced at runtime so validate with zod, avoid mass assignment by whitelisting title/body and only allowing published for editors (attacker can send authorId etc.), enforce length limits server-side, fix revalidation (revalidate /posts and /posts/[id] on update, list on delete) and redirect to /posts after delete, return typed errors instead of throwing, mention confirm dialog for delete and that hiding buttons in UI is not authorization'
},
{
  level: 'Hard',
  titleVi: 'Server Action thêm vào giỏ hàng',
  titleEn: 'Add To Cart Action',
  lang: 'Next.js · TypeScript',
  topic: 'Server Actions',
  requirements: 'Members pay the member price and everyone else pays the regular price. Signed-out visitors must sign in before adding to cart. Quantity must be a whole number from 1 up to available stock. Adding the same product twice increases the quantity of the existing cart line. The cart badge must show the new count immediately after the action returns.',
  requirementsVi: 'Thành viên trả giá thành viên còn những người khác trả giá thường. Người dùng chưa đăng nhập phải đăng nhập trước khi thêm vào giỏ. Số lượng phải là số nguyên từ 1 đến số hàng tồn kho. Thêm cùng một sản phẩm hai lần sẽ tăng số lượng của dòng giỏ hàng hiện có. Huy hiệu giỏ hàng phải hiển thị số lượng mới ngay sau khi action trả về.',
  code: `// app/products/[id]/page.tsx
import { getProduct } from '@/lib/catalog'
import { getSession } from '@/lib/auth'
import { addToCart } from './actions'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await getProduct(id)
  const session = await getSession()
  const price = session?.user.isMember ? product.memberPrice : product.price
  const add = addToCart.bind(null, product.id, price, session?.user.id)

  return (
    <form action={add}>
      <h1>{product.name}</h1>
      <p>{price} VND</p>
      <input name="qty" type="number" min={1} defaultValue={1} />
      <button>Add to cart</button>
    </form>
  )
}

// app/products/[id]/actions.ts
'use server'
import { db } from '@/lib/db'
import { revalidateTag } from 'next/cache'

export async function addToCart(
  productId: string,
  price: number,
  userId: string | undefined,
  formData: FormData
) {
  const qty = Number(formData.get('qty'))
  await db.cartItem.create({ data: { productId, price, qty, userId } })
  revalidateTag('cart')
}`,
  criteria: 'Arguments passed via .bind() are serialized to the client and are not encrypted or signed (unlike closure variables), so price and userId are attacker-controlled, bind only productId and recompute price and membership from the session and DB inside the action, read userId from the verified session and redirect/return error when signed out, validate qty as integer 1..stock server-side (NaN, negative, fractional), upsert/increment existing cart line in a transaction instead of create, handle missing product with notFound, use updateTag with a per-user tag (cart:userId) for read-your-own-writes since single-arg revalidateTag is deprecated in Next 16 and revalidateTag(tag, max) is stale-while-revalidate, prioritize price tampering as highest severity'
},
{
  level: 'Hard',
  titleVi: 'Bảo vệ khu vực admin',
  titleEn: 'Admin Area Protection',
  lang: 'Next.js · TypeScript',
  topic: 'Auth & Proxy',
  requirements: 'The app runs on Next.js 16 on a self-hosted Node server. Only verified admins may view any page under /admin or run admin actions. Signed-out visitors to /dashboard or any /admin page are redirected to /login. Admin tables show only name, email, role and ban status.',
  requirementsVi: 'Ứng dụng chạy Next.js 16 trên một Node server tự host. Chỉ admin đã xác minh mới được xem bất kỳ trang nào dưới /admin hoặc chạy admin action. Người chưa đăng nhập truy cập /dashboard hoặc bất kỳ trang /admin nào được redirect về /login. Bảng admin chỉ hiển thị tên, email, role và trạng thái bị cấm.',
  code: `// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const session = req.cookies.get('session')?.value
  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (req.nextUrl.pathname.startsWith('/admin')) {
    const role = req.cookies.get('role')?.value
    if (role !== 'admin') return NextResponse.redirect(new URL('/', req.url))
  }
  return NextResponse.next()
}

export const config = { matcher: ['/admin', '/dashboard'] }

// app/admin/users/page.tsx
import { db } from '@/lib/db'
import { UserTable } from './UserTable'

export default async function AdminUsers() {
  const users = await db.user.findMany()
  return <UserTable users={users} />
}

// app/admin/users/actions.ts
'use server'
import { db } from '@/lib/db'

export async function banUser(userId: string) {
  await db.user.update({ where: { id: userId }, data: { banned: true } })
}`,
  criteria: 'Role comes from a client-editable cookie so anyone can set role=admin, session cookie presence is not verification (validate signature/session store), matcher only matches exact /admin and /dashboard so /admin/users is unprotected (use /admin/:path*), middleware-only auth is unsafe (CVE-2025-29927 x-middleware-subrequest bypass, matcher drift) so authorize in a data access layer, the page and every server action, banUser has no auth check and is a public POST endpoint, findMany leaks passwordHash and tokens to UserTable so select only needed fields/DTO, rename to proxy.ts in Next 16 (Node runtime) and keep it as optimistic redirect only, keep Next patched, prioritize the role cookie and unauthenticated action'
},
{
  level: 'Hard',
  titleVi: 'Tóm tắt tài khoản có cache',
  titleEn: 'Cached Account Summary',
  lang: 'Next.js · TypeScript',
  topic: 'Caching',
  requirements: 'Recommendations are personal and must never be shown to another user. Signed-out visitors are redirected to /login. The banner depends on the subscription plan stored on the user record in the database. When a user updates preferences, their recommendations must refresh on the next visit. The page is dynamic and must not fail at request time.',
  requirementsVi: 'Gợi ý mang tính cá nhân và không bao giờ được hiển thị cho người dùng khác. Người dùng chưa đăng nhập được redirect về /login. Banner phụ thuộc vào gói đăng ký lưu trong bản ghi người dùng ở database. Khi người dùng cập nhật sở thích, gợi ý của họ phải được làm mới ở lần truy cập tiếp theo. Trang là dynamic và không được lỗi khi xử lý request.',
  code: `// app/account/page.tsx
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'
import { db } from '@/lib/db'
import { Banner, RecommendationList } from './components'

async function getCurrentUserId() {
  const store = await cookies()
  return store.get('uid')?.value ?? null
}

async function getRecommendations() {
  'use cache'
  cacheLife('hours')
  const userId = await getCurrentUserId()
  return db.recommendation.findMany({ where: { userId }, take: 10 })
}

export default async function AccountPage() {
  const store = await cookies()
  const plan = store.get('plan')?.value ?? 'free'

  async function getPlanBanner() {
    'use cache'
    cacheTag('banner')
    return db.banner.findFirst({ where: { plan } })
  }

  const [recs, banner] = await Promise.all([getRecommendations(), getPlanBanner()])
  return (
    <main>
      <Banner data={banner} />
      <RecommendationList items={recs} />
    </main>
  )
}`,
  criteria: 'cookies() cannot be called anywhere inside a use cache scope (passes build, throws at runtime on dynamic routes), read the verified session outside and pass userId as an argument so it becomes part of the cache key, uid cookie is unsigned so users can read others recommendations (use verified session), handle null user with redirect before querying (where userId null may match or leak rows), plan comes from a client cookie instead of the DB user record, closure-captured plan is part of the key (explain closure capture semantics and the risk of keying on the wrong value), add cacheTag(recs:userId) and call updateTag/revalidateTag after preference changes, consider use cache: private or no caching for per-user data and discuss shared cache trade-offs'
},
{
  level: 'Hard',
  titleVi: 'Xử lý lỗi báo giá có cache',
  titleEn: 'Cached Quote Error Handling',
  lang: 'Next.js · TypeScript',
  topic: 'Caching',
  requirements: 'The same region and weight should reuse a cached shipping quote for a few minutes. Regions we do not serve must show a friendly message instead of the error page. Temporary provider failures must not be cached as valid quotes. The rates request should be shared with the delivery estimate component that also needs it during the same request.',
  requirementsVi: 'Cùng region và khối lượng nên dùng lại báo giá vận chuyển đã cache trong vài phút. Các region không phục vụ phải hiển thị thông báo thân thiện thay vì trang lỗi. Lỗi tạm thời từ nhà cung cấp không được cache như báo giá hợp lệ. Request lấy rates nên được dùng chung với component ước tính giao hàng cũng cần nó trong cùng một request.',
  code: `// lib/pricing.ts
import { cache } from 'react'
import { cacheLife, cacheTag } from 'next/cache'

export class QuoteError extends Error {
  constructor(public code: 'OUT_OF_REGION' | 'RATE_LIMITED', message: string) {
    super(message)
  }
}

export const getRates = cache(async (region: string) => {
  const res = await fetch('https://rates.example.com/' + region)
  return res.json()
})

export async function getShippingQuote(origin: URL, weightKg: number, region: string) {
  'use cache'
  cacheLife('minutes')
  cacheTag('quotes')
  const rates = await getRates(region)
  if (!rates.available) {
    throw new QuoteError('OUT_OF_REGION', 'We do not ship to ' + region)
  }
  return { price: rates.base + rates.perKg * weightKg, origin }
}

// app/checkout/ShippingSection.tsx
import * as pricing from '@/lib/pricing'

export async function ShippingSection({ region, weightKg }: { region: string; weightKg: number }) {
  try {
    const quote = await pricing.getShippingQuote(new URL('https://warehouse.example/hcm'), weightKg, region)
    return <p>Shipping: {quote.price}</p>
  } catch (e) {
    if (e instanceof pricing.QuoteError && e.code === 'OUT_OF_REGION') return <p>{e.message}</p>
    throw e
  }
}`,
  criteria: 'use cache arguments and return values must be serializable so URL instance breaks (pass a string), errors thrown across the cache boundary lose their class and custom code so instanceof check fails and users see error page, return a discriminated result {ok:false, code} for expected outcomes so out-of-region can be cached, fetch has no res.ok check so 429/5xx payloads get cached as quotes for minutes (throw for transient failures so they are not cached), React.cache is isolated inside cached scopes so getRates is not deduped with the delivery estimate (fetch outside or cache rates separately), normalize/round weight and region to keep cache keys bounded, mention escaping region in message and money precision'
},
{
  level: 'Hard',
  titleVi: 'Hồ sơ không cập nhật sau khi lưu',
  titleEn: 'Stale Profile After Save',
  lang: 'Next.js · TypeScript',
  topic: 'Cache Invalidation',
  requirements: 'After saving, the user must immediately see their new display name instead of a stale cached one. A save by one user must not invalidate cached profiles of other users. Display names are 1 to 50 characters after trimming. Support staff may send users a /settings?fresh=1 link that forces their profile to reload from the database.',
  requirementsVi: 'Sau khi lưu, người dùng phải thấy ngay tên hiển thị mới thay vì bản cache cũ. Việc lưu của một người dùng không được invalidate profile đã cache của người dùng khác. Tên hiển thị dài 1 đến 50 ký tự sau khi trim. Nhân viên hỗ trợ có thể gửi người dùng link /settings?fresh=1 để buộc tải lại profile từ database.',
  code: `// lib/data.ts
import { cacheTag, cacheLife } from 'next/cache'
import { db } from '@/lib/db'

export async function getProfile(userId: string) {
  'use cache'
  cacheTag('profile-' + userId)
  cacheLife('days')
  return db.profile.findUnique({ where: { userId } })
}

// app/settings/actions.ts
'use server'
import { revalidateTag } from 'next/cache'
import { verifySession } from '@/lib/auth'
import { db } from '@/lib/db'

export async function saveDisplayName(formData: FormData) {
  const { userId } = await verifySession()
  const name = String(formData.get('name')).trim()
  await db.profile.update({ where: { userId }, data: { displayName: name } })
  revalidateTag('profile')
}

// app/settings/page.tsx
import { revalidateTag } from 'next/cache'
import { verifySession } from '@/lib/auth'
import * as data from '@/lib/data'
import * as actions from './actions'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ fresh?: string }>
}) {
  const { userId } = await verifySession()
  if ((await searchParams).fresh) revalidateTag('profile-' + userId)
  const profile = await data.getProfile(userId)
  return (
    <form action={actions.saveDisplayName}>
      <input name="name" defaultValue={profile?.displayName ?? ''} />
      <button>Save</button>
    </form>
  )
}`,
  criteria: 'Action revalidates tag profile which does not match profile-userId so nothing is invalidated, single-arg revalidateTag is deprecated in Next 16 and revalidateTag(tag, max) is stale-while-revalidate so the user still sees the old name, use updateTag(profile-userId) inside the Server Action for read-your-own-writes, calling revalidateTag during render throws so move the fresh=1 reload to a Server Action/route handler or bypass the cache by reading uncached data, consider abuse of a GET that busts caches, validate name (String(null) becomes null, length 1..50) with zod and return field errors, add label and pending state'
},
{
  level: 'Hard',
  titleVi: 'Dữ liệu truyền vào trang hồ sơ',
  titleEn: 'Profile Page Props',
  lang: 'Next.js · TypeScript',
  topic: 'Data Exposure',
  requirements: 'Profiles are public and visible to signed-out visitors. Only the name, handle, avatar and staff badge are public. The email address may be revealed only when the user has opted in with emailPublic. Database helpers must never be importable from client components.',
  requirementsVi: 'Profile là công khai và người chưa đăng nhập cũng xem được. Chỉ tên, handle, avatar và huy hiệu staff là công khai. Địa chỉ email chỉ được hiển thị khi người dùng đã bật emailPublic. Các helper database không bao giờ được import từ client component.',
  code: `// lib/users.ts
import { db } from './db'

export async function getUserByHandle(handle: string) {
  return db.user.findUnique({ where: { handle }, include: { sessions: true } })
}

// app/u/[handle]/page.tsx
import { notFound } from 'next/navigation'
import * as users from '@/lib/users'
import { ProfileCard } from './ProfileCard'

export default async function ProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const user = await users.getUserByHandle(handle)
  if (!user) notFound()
  return <ProfileCard user={user} />
}

// app/u/[handle]/ProfileCard.tsx
'use client'
import { useState } from 'react'

export function ProfileCard({ user }: { user: any }) {
  const [showEmail, setShowEmail] = useState(false)
  return (
    <div>
      <img src={user.avatarUrl} />
      <h1>{user.name}</h1>
      {user.emailPublic && showEmail && <a href={'mailto:' + user.email}>{user.email}</a>}
      <button onClick={() => setShowEmail(s => !s)}>Show email</button>
      {user.isAdmin && <span>Staff</span>}
    </div>
  )
}`,
  criteria: 'Every prop passed to a client component is serialized into the RSC payload/HTML so passwordHash, session tokens, private email and other columns are exposed even if not rendered, build a DTO with only public fields and include email only when emailPublic is true, remove include sessions and use select, add import server-only to lib/users so it cannot be bundled into client code, replace any with a typed DTO, hide the email button when not opted in and add aria-expanded, add alt text to avatar, mention session token leak as account-takeover severity and consider React taint APIs'
},
{
  level: 'Hard',
  titleVi: 'Endpoint tùy chọn email',
  titleEn: 'Email Preferences Endpoints',
  lang: 'Next.js · TypeScript',
  topic: 'Route Handlers',
  requirements: 'Every newsletter email contains a one-click unsubscribe link. Only the recipient of that email may unsubscribe their address. Link scanners and mail prefetchers must not unsubscribe anyone. Signed-in users can change their account email only from our own site. A new email address must be valid and confirmed before it replaces the old one.',
  requirementsVi: 'Mỗi email newsletter có một link hủy đăng ký một chạm. Chỉ người nhận email đó mới được hủy đăng ký địa chỉ của mình. Trình quét link và prefetch của ứng dụng mail không được hủy đăng ký bất kỳ ai. Người dùng đã đăng nhập chỉ được đổi email tài khoản từ chính site của chúng ta. Email mới phải hợp lệ và được xác nhận trước khi thay thế email cũ.',
  code: `// app/api/newsletter/unsubscribe/route.ts
import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const email = new URL(req.url).searchParams.get('email')
  await db.subscriber.delete({ where: { email: email! } })
  return NextResponse.redirect(new URL('/unsubscribed', req.url))
}

// app/api/account/email/route.ts
import { cookies } from 'next/headers'
import { getSessionUser } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  const user = await getSessionUser((await cookies()).get('session')?.value)
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const { email } = await req.json()
  await db.user.update({ where: { id: user.id }, data: { email } })
  return Response.json(
    { ok: true },
    { headers: { 'Access-Control-Allow-Origin': '*' } }
  )
}`,
  criteria: 'Unsubscribe by raw email lets anyone unsubscribe anyone, use a signed expiring token (HMAC) per recipient, GET must not mutate because scanners/prefetchers follow links so show a confirmation page and mutate on POST (support List-Unsubscribe-Post one-click), handle missing email/not-found without 500 or enumeration, route handlers have no built-in CSRF protection unlike Server Actions so verify Origin/Host, require application/json content type (req.json also parses text/plain form posts), rely on SameSite cookies, remove wildcard CORS, validate email with zod and require confirmation link to the new address (and notify old address) before switching to prevent account takeover, prioritize account takeover and CSRF'
},
{
  level: 'Hard',
  titleVi: 'Trang bài viết từ CMS',
  titleEn: 'CMS Article Page',
  lang: 'Next.js · TypeScript',
  topic: 'XSS & SEO',
  requirements: 'Docs are written in Markdown by community contributors through the CMS and rendered on the server. Contributors may use headings, lists, links, code blocks and images but no scripts or inline event handlers. Each page exposes its title in the browser tab, in search snippets and as JSON-LD structured data. Unknown paths must show the 404 page. The CMS is rate limited, so each document should be fetched once per request.',
  requirementsVi: 'Tài liệu được cộng đồng viết bằng Markdown qua CMS và render trên server. Người đóng góp được dùng heading, list, link, code block và ảnh nhưng không được dùng script hoặc inline event handler. Mỗi trang hiển thị tiêu đề trên tab trình duyệt, trong kết quả tìm kiếm và dưới dạng structured data JSON-LD. Đường dẫn không tồn tại phải hiển thị trang 404. CMS bị giới hạn tần suất, nên mỗi tài liệu chỉ nên được lấy một lần mỗi request.',
  code: `// app/docs/[...slug]/page.tsx
import type { Metadata } from 'next'
import { marked } from 'marked'
import { getDoc } from '@/lib/cms'

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const doc = await getDoc(slug.join('/'))
  return { title: doc.title, description: doc.summary }
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params
  const doc = await getDoc(slug.join('/'))
  const html = await marked.parse(doc.markdown)

  return (
    <article>
      <h1 dangerouslySetInnerHTML={{ __html: doc.title }} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ '@type': 'TechArticle', headline: doc.title }),
        }}
      />
    </article>
  )
}`,
  criteria: 'marked does not sanitize so raw HTML, event handlers and javascript: links cause stored XSS, sanitize the generated HTML with an allowlist (DOMPurify/sanitize-html/rehype-sanitize) and add a CSP, render the title as plain text instead of innerHTML, JSON.stringify does not escape </script> so escape < as \\u003c in JSON-LD and include @context, call notFound() when getDoc returns null in both page and generateMetadata, dedupe getDoc with React cache (or use cache) because metadata and page each fetch, mention validating slug segments, prioritize XSS over SEO issues'
},
{
  level: 'Hard',
  titleVi: 'Review PR nâng cấp dependency',
  titleEn: 'Dependency Upgrade PR',
  lang: 'Next.js · package.json',
  topic: 'Dependency Security',
  requirements: 'This PR prepares the dashboard for production on the public internet. Builds must be reproducible from the lockfile in CI. All dependencies must be free of known critical vulnerabilities as of December 2025. Third-party code must come from the npm registry or a pinned, reviewed commit. Production runs on Node.js 20 LTS.',
  requirementsVi: 'PR này chuẩn bị đưa dashboard lên production trên internet công khai. Build phải tái lập được từ lockfile trong CI. Mọi dependency phải không có lỗ hổng nghiêm trọng đã biết tính đến tháng 12 năm 2025. Code bên thứ ba phải đến từ npm registry hoặc một commit đã được pin và review. Production chạy trên Node.js 20 LTS.',
  code: `// package.json in PR "chore: enable RSC streaming for dashboard"
const packageJson = {
  name: 'acme-dashboard',
  private: true,
  scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
  dependencies: {
    next: '15.1.0',
    react: '^19.1.0',
    'react-dom': '^19.1.0',
    'react-server-dom-webpack': '19.1.0',
    'next-auth': 'latest',
    'chart-kit': 'git+https://github.com/some-user/chart-kit.git',
  },
  devDependencies: {
    typescript: '^5.6.0',
    eslint: '^9.0.0',
  },
  overrides: {
    'react-server-dom-webpack': '19.1.0',
  },
  engines: { node: '>=16' },
}

export default packageJson`,
  criteria: 'react-server-dom-webpack 19.1.0 is affected by CVE-2025-55182 (critical unauthenticated RCE in React Server Components, affected 19.0 to 19.2.0, fixed in 19.0.1/19.1.2/19.2.1), the override pins the vulnerable version for the whole tree so remove it or bump to a patched version, next 15.1.0 bundles vulnerable RSC and also predates the CVE-2025-29927 middleware bypass fix so upgrade to the latest patched release of the line, remove the unnecessary direct react-server-dom-webpack dependency since Next vendors it, replace latest with a pinned version and commit the lockfile with npm ci, pin the git dependency to a reviewed commit SHA or publish to the registry, fix engines to a supported Node (>=18.18 for Next 15, >=20.9 for Next 16), recommend npm audit/Dependabot and rotating secrets if already deployed vulnerable'
},
{
  level: 'Hard',
  titleVi: 'Blog đa ngôn ngữ và metadata SEO',
  titleEn: 'Localized Blog Metadata',
  lang: 'Next.js · TypeScript',
  topic: 'i18n & SEO',
  requirements: 'The blog is published in English, Vietnamese and Japanese under /en, /vi and /ja. All existing posts in every locale must be prerendered at build time, and posts published later should still render on demand. Unsupported locales must return 404. Search engines must see the title, Open Graph data, canonical URL and hreflang links for the page language. Screen readers must announce content in the correct language.',
  requirementsVi: 'Blog được xuất bản bằng tiếng Anh, tiếng Việt và tiếng Nhật dưới /en, /vi và /ja. Mọi bài viết hiện có ở mọi locale phải được prerender lúc build, và bài đăng sau đó vẫn phải render theo yêu cầu. Locale không được hỗ trợ phải trả về 404. Công cụ tìm kiếm phải thấy tiêu đề, dữ liệu Open Graph, canonical URL và link hreflang đúng ngôn ngữ của trang. Screen reader phải đọc nội dung bằng đúng ngôn ngữ.',
  code: `// app/[locale]/blog/[slug]/page.tsx
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPost, getAllSlugs } from '@/lib/blog'

const locales = ['en', 'vi', 'ja']

export const dynamicParams = true

export async function generateStaticParams() {
  const slugs = await getAllSlugs()
  return slugs.map(slug => ({ slug }))
}

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost('en', slug)
  return {
    title: post?.title,
    openGraph: { title: post?.title, images: [post?.cover] },
    alternates: { canonical: 'https://example.com/blog/' + slug },
  }
}

export default async function BlogPost({ params }: Props) {
  const { locale, slug } = await params
  const post = await getPost(locale, slug)
  if (!post) notFound()
  return (
    <html lang="en">
      <body>
        <article>
          <h1>{post.title}</h1>
          <div>{post.excerpt}</div>
        </article>
      </body>
    </html>
  )
}`,
  criteria: 'generateStaticParams omits locale so nothing is prerendered per locale (return locale x slug pairs or generate locale in the parent layout), dynamicParams true is right for new posts but locale must be validated against the list with notFound (or a [locale] layout with dynamicParams false), locales constant is unused, metadata always loads English so titles are wrong for vi/ja, canonical drops the locale and alternates.languages hreflang plus openGraph.locale are missing, images array may contain undefined, handle missing post in metadata, html/body with hardcoded lang=en belong in the root/[locale] layout with lang={locale}, dedupe getPost with React cache'
},
{
  level: 'Hard',
  titleVi: 'Nâng cấp cache lên Next 15',
  titleEn: 'Next 15 Caching Migration',
  lang: 'Next.js · TypeScript',
  topic: 'Caching Defaults',
  requirements: 'The FX provider charges per request, so exchange rates may be up to one hour old. The balance shown must always belong to the signed-in user and be current. The app was migrated from Next.js 14 to Next.js 15 and must keep the same production cost profile. Signed-out requests to /api/me must get a 401 response. The app is deployed on several domains, not only on localhost.',
  requirementsVi: 'Nhà cung cấp FX tính phí theo từng request, nên tỷ giá có thể cũ tối đa một giờ. Số dư hiển thị phải luôn thuộc về người dùng đang đăng nhập và là số mới nhất. Ứng dụng đã được nâng từ Next.js 14 lên Next.js 15 và phải giữ nguyên chi phí vận hành production. Request chưa đăng nhập tới /api/me phải nhận response 401. Ứng dụng được deploy trên nhiều domain, không chỉ localhost.',
  code: `// app/api/me/route.ts
import { cookies } from 'next/headers'
import { getUserFromToken } from '@/lib/auth'

export const dynamic = 'force-static'
export const revalidate = 300

export async function GET() {
  const token = (await cookies()).get('token')?.value
  const user = await getUserFromToken(token)
  return Response.json({ id: user?.id, name: user?.name, balance: user?.balance })
}

// app/rates/page.tsx
export default async function RatesPage() {
  const res = await fetch('https://fx.example.com/v1/latest?base=USD')
  const { rates } = await res.json()
  const me = await fetch('http://localhost:3000/api/me').then(r => r.json())

  return (
    <main>
      <p>Hi {me.name}, your balance is {me.balance}</p>
      <ul>
        {Object.entries(rates).map(([code, rate]) => (
          <li key={code}>{code}: {String(rate)}</li>
        ))}
      </ul>
    </main>
  )
}`,
  criteria: 'force-static plus revalidate on a per-user route either makes cookies() empty or caches one response for everyone (balance leak), remove it and keep the handler dynamic with Cache-Control private, no-store, return 401 when no user, Next 15 no longer caches fetch by default so the FX call hits the paid API on every request (add cache force-cache with next.revalidate 3600 or use cache with cacheLife hours and a tag), fetching your own route handler from a Server Component adds a network hop, hardcodes localhost and does not forward cookies so the user is always anonymous (call the data layer directly), check res.ok for both fetches, mention GET route handlers and client router cache defaults changed in Next 15'
},
]
