module.exports = [
{
  level: 'Medium',
  titleVi: 'Trạng thái chờ form đăng ký bản tin',
  titleEn: 'Newsletter Signup Pending State',
  lang: 'React · TypeScript',
  topic: 'useFormStatus',
  requirements: 'Visitors subscribe to the newsletter with their email address. While the request is in flight the button must be disabled and show progress. Emails must be validated and normalized on the server, and an existing subscriber must not create a second row. The email input must have an accessible label.',
  requirementsVi: 'Khách truy cập đăng ký nhận bản tin bằng địa chỉ email. Trong khi request đang chạy, nút phải bị vô hiệu hóa và hiển thị tiến trình. Email phải được validate và chuẩn hóa ở server, và một subscriber đã tồn tại không được tạo thêm dòng thứ hai. Ô nhập email phải có label truy cập được.',
  code: `// actions.ts
'use server';
declare const db: { subscribers: { insert(row: { email: string }): Promise<void> } }

export async function subscribe(formData: FormData) {
  const email = formData.get('email') as string;
  await db.subscribers.insert({ email });
}

// NewsletterForm.tsx
'use client';
import { useFormStatus } from 'react-dom';

export function NewsletterForm() {
  const { pending } = useFormStatus();

  return (
    <form action={subscribe}>
      <input type="email" name="email" placeholder="you@example.com" />
      <button type="submit" disabled={pending}>
        {pending ? 'Subscribing…' : 'Subscribe'}
      </button>
    </form>
  );
}`,
  criteria: 'useFormStatus only reads a parent <form> so pending is always false here and double submits are possible, move the button into a child SubmitButton component rendered inside the form, server action must validate type and format of email (client type="email" is not trust), trim and lowercase, upsert or unique constraint to avoid duplicates, return an error/success state instead of throwing, add a visible <label> or aria-label instead of placeholder only'
},
{
  level: 'Medium',
  titleVi: 'Áp dụng mã giảm giá với useActionState',
  titleEn: 'Coupon Redeem Action',
  lang: 'React · TypeScript',
  topic: 'useActionState',
  requirements: 'Shoppers enter a coupon code and apply it to the current cart. The Apply button is disabled while a redemption is in progress. If the code is rejected or the network fails, an error is shown and announced to screen readers. After a failed attempt the typed code stays in the field so it can be corrected. A successful redemption shows the discount percentage.',
  requirementsVi: 'Người mua nhập mã coupon và áp dụng vào giỏ hàng hiện tại. Nút Apply bị vô hiệu hóa trong khi đang redeem. Nếu mã bị từ chối hoặc mạng lỗi, một thông báo lỗi được hiển thị và được đọc cho screen reader. Sau một lần thất bại, mã đã nhập vẫn giữ nguyên trong ô để người dùng sửa. Redeem thành công sẽ hiển thị phần trăm giảm giá.',
  code: `'use client';
import { useActionState } from 'react';
import { redeemCoupon } from './actions';

type State = { error?: string; discount?: number };

async function redeem(formData: FormData, prev: State): Promise<State> {
  const code = String(formData.get('code')).trim().toUpperCase();
  const res = await redeemCoupon(code);
  if (!res.ok) return { error: 'Invalid code' };
  return { discount: res.discount };
}

export function CouponForm() {
  const [state, formAction] = useActionState(redeem, {});

  return (
    <form action={formAction}>
      <label htmlFor="code">Coupon code</label>
      <input id="code" name="code" />
      <button>Apply</button>
      {state.error && <p className="error">{state.error}</p>}
      {state.discount && <p>Saved {state.discount}%</p>}
    </form>
  );
}`,
  criteria: 'Action signature is (prevState, formData), swapped args make formData.get throw, use the third tuple value isPending to disable the button, wrap redeemCoupon in try/catch and return an error state for network failures, uncontrolled form auto-resets after the action so keep the code via returning it in state and defaultValue (or controlled input), error needs role="alert" or aria-live, state.discount && renders 0 for a zero discount'
},
{
  level: 'Medium',
  titleVi: 'Registry ref cho thư viện ảnh',
  titleEn: 'Gallery Ref Registry',
  lang: 'React · TypeScript',
  topic: 'React 19 Refs',
  requirements: 'The gallery shows thumbnails that can be added, removed and filtered at runtime. The Jump button scrolls the currently selected thumbnail into view and moves focus to it. The ref registry must only contain nodes that are currently mounted. Scrolling must respect the user setting for reduced motion. The code targets React 19 and should use its current ref APIs.',
  requirementsVi: 'Gallery hiển thị các thumbnail có thể được thêm, xóa và lọc lúc runtime. Nút Jump cuộn thumbnail đang được chọn vào vùng nhìn thấy và chuyển focus tới nó. Registry ref chỉ được chứa các node đang được mount. Việc cuộn phải tôn trọng cài đặt reduced motion của người dùng. Code nhắm tới React 19 và nên dùng các API ref hiện hành.',
  code: `import { useRef, forwardRef } from 'react';

type Photo = { id: string; url: string; alt: string };

const Thumb = forwardRef<HTMLImageElement, { photo: Photo }>(({ photo }, ref) => (
  <img ref={ref} src={photo.url} alt={photo.alt} />
));

export function Gallery({ photos, activeId }: { photos: Photo[]; activeId: string }) {
  const nodes = useRef(new Map<string, HTMLImageElement>());

  function scrollToActive() {
    nodes.current.get(activeId)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>
      <button onClick={scrollToActive}>Jump to selected</button>
      {photos.map(p => (
        <Thumb
          key={p.id}
          photo={p}
          ref={el => nodes.current.set(p.id, el!)}
        />
      ))}
    </div>
  );
}`,
  criteria: 'Implicit-return arrow returns the Map, which React 19 treats as a ref cleanup (and @types/react 19 rejects), entries are never deleted so removed thumbnails leave detached nodes and Jump scrolls to nothing, use a block body that sets and returns a cleanup () => nodes.current.delete(p.id), el! hides the null case, forwardRef is unnecessary in React 19 (accept ref as a prop), honor prefers-reduced-motion (matchMedia, behavior auto), move focus to the target (tabIndex/focus with preventScroll or a focusable wrapper)'
},
{
  level: 'Medium',
  titleVi: 'ID cho nhóm radio truy cập được',
  titleEn: 'Accessible Radio Group IDs',
  lang: 'React · TypeScript',
  topic: 'useId',
  requirements: 'The radio group component is reused several times on the same settings page. Every radio input must be programmatically linked to its label and, when a hint exists, to that hint. IDs must be unique per instance and identical between server and client render. Tests must keep passing across React minor upgrades.',
  requirementsVi: 'Component radio group được dùng lại nhiều lần trên cùng một trang cài đặt. Mỗi radio input phải được liên kết bằng code với label của nó và, khi có hint, với hint đó. ID phải là duy nhất cho mỗi instance và giống nhau giữa render server và client. Test phải tiếp tục pass qua các lần nâng cấp minor của React.',
  code: `import { test, expect } from '@jest/globals'
import '@testing-library/jest-dom'
import { render } from '@testing-library/react'

import { useId } from 'react';

type Option = { value: string; label: string };
type Props = { legend: string; name: string; options: Option[]; hint?: string };

export function RadioGroup({ legend, name, options, hint }: Props) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {hint && <p id="hint">{hint}</p>}
      {options.map(opt => {
        const id = useId();
        return (
          <div key={id}>
            <input type="radio" id={id} name={name} value={opt.value} aria-describedby="hint" />
            <label htmlFor={id}>{opt.label}</label>
          </div>
        );
      })}
    </fieldset>
  );
}

// RadioGroup.test.tsx
test('labels are wired', () => {
  render(<RadioGroup legend="Plan" name="plan" options={[{ value: 'pro', label: 'Pro' }]} />);
  expect(document.getElementById(':r1:')).toHaveAccessibleName('Pro');
});`,
  criteria: 'Calling useId inside map breaks the Rules of Hooks (hook count changes when options change), call useId once at top and derive per-option ids like id + "-" + opt.value, never use useId as a list key (use opt.value), hard-coded id="hint" collides across instances, aria-describedby must use the generated hint id and be omitted when no hint, test hard-codes the :r1: format which changed to _r_ in React 19.2, query with getByLabelText/getByRole instead of generated ids'
},
{
  level: 'Medium',
  titleVi: 'Tooltip bị nháy khi định vị',
  titleEn: 'Tooltip Positioning Flicker',
  lang: 'React · TypeScript',
  topic: 'Layout Effects',
  requirements: 'The tooltip appears next to its anchor without visibly jumping from the top-left corner. It prefers to sit above the anchor and flips below when there is not enough room. It must stay fully inside the viewport horizontally. Its position updates when the page scrolls or the window resizes.',
  requirementsVi: 'Tooltip xuất hiện cạnh anchor mà không bị nhảy từ góc trên bên trái. Nó ưu tiên nằm phía trên anchor và lật xuống dưới khi không đủ chỗ. Nó phải nằm trọn trong viewport theo chiều ngang. Vị trí của nó được cập nhật khi trang cuộn hoặc cửa sổ thay đổi kích thước.',
  code: `import { useEffect, useRef, useState, type ReactNode } from 'react';

export function Tooltip({ anchor, children }: { anchor: HTMLElement; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const a = anchor.getBoundingClientRect();
    const t = ref.current!.getBoundingClientRect();
    const fitsAbove = a.top - t.height > 0;
    setPos({
      top: fitsAbove ? a.top - t.height : a.bottom,
      left: a.left + a.width / 2 - t.width / 2,
    });
  });

  return (
    <div
      ref={ref}
      role="tooltip"
      style={{ position: 'fixed', top: pos.top, left: pos.left }}
    >
      {children}
    </div>
  );
}`,
  criteria: 'Effect has no dependency array and always sets a new object, causing an infinite render loop, measure in useLayoutEffect so the first paint is already positioned (useEffect paints at 0,0 then jumps), depend on anchor and re-measure on scroll (capture) and resize with listener cleanup or ResizeObserver, clamp left between 0 and window.innerWidth - width, mention anchor aria-describedby linkage as a11y follow-up'
},
{
  level: 'Medium',
  titleVi: 'Trình sửa địa chỉ giao hàng',
  titleEn: 'Shipping Address Editor',
  lang: 'React · TypeScript',
  topic: 'Controlled Inputs',
  requirements: 'Customers can create a new address or edit an existing one in the same form. Cancel must discard edits and leave the saved address untouched. Line 2 is optional, while line 1, city and postcode are required before saving. The console must stay free of React warnings while typing.',
  requirementsVi: 'Khách hàng có thể tạo địa chỉ mới hoặc sửa địa chỉ có sẵn trong cùng một form. Cancel phải bỏ các thay đổi và giữ nguyên địa chỉ đã lưu. Line 2 là tùy chọn, còn line 1, city và postcode là bắt buộc trước khi lưu. Console không được có cảnh báo React nào khi gõ.',
  code: `import { useState, type ChangeEvent, type FormEvent } from 'react';

type Address = { line1: string; line2?: string; city: string; postcode: string };
type Props = { initial?: Address; onSave: (a: Address) => void; onCancel: () => void };

export function AddressEditor({ initial, onSave, onCancel }: Props) {
  const [address, setAddress] = useState<Partial<Address>>(initial ?? {});

  const update = (field: keyof Address) => (e: ChangeEvent<HTMLInputElement>) => {
    address[field] = e.target.value;
    setAddress({ ...address });
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    onSave(address as Address);
  }

  return (
    <form onSubmit={submit}>
      <label>Line 1 <input value={address.line1} onChange={update('line1')} /></label>
      <label>Line 2 <input value={address.line2} onChange={update('line2')} /></label>
      <label>City <input value={address.city} onChange={update('city')} /></label>
      <label>Postcode <input value={address.postcode} onChange={update('postcode')} /></label>
      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}`,
  criteria: 'State aliases the initial prop object and update mutates it, so Cancel shows edited data in the parent (data correctness), use immutable update setAddress(a => ({ ...a, [field]: value })), undefined values make inputs switch from uncontrolled to controlled (use ?? \'\' or full defaults), cast as Address hides missing required fields, validate required fields (trimmed) and show errors with required/aria-invalid, mention resetting state via key when initial changes'
},
{
  level: 'Medium',
  titleVi: 'Bảng đơn hàng',
  titleEn: 'Orders Table Filtering',
  lang: 'React · TypeScript',
  topic: 'Rendering Performance',
  requirements: 'The orders table renders up to two thousand rows and is filtered as the user types. Typing in the filter must not re-render rows whose data and selection did not change. Selecting an order highlights exactly that order, even after filtering. Selection must work with the keyboard as well as the mouse.',
  requirementsVi: 'Bảng đơn hàng render tới hai nghìn dòng và được lọc khi người dùng gõ. Gõ vào ô lọc không được re-render các dòng có dữ liệu và trạng thái chọn không đổi. Chọn một đơn hàng sẽ làm nổi bật đúng đơn đó, kể cả sau khi lọc. Việc chọn phải hoạt động bằng bàn phím cũng như chuột.',
  code: `import { memo, useState, type CSSProperties } from 'react';

type Order = { id: string; customer: string; total: number; status: string };
type RowProps = { order: Order; style: CSSProperties; onSelect: (id: string) => void; selected: boolean };

const OrderRow = memo(function OrderRow({ order, style, onSelect, selected }: RowProps) {
  return (
    <tr style={style} onClick={() => onSelect(order.id)} aria-selected={selected}>
      <td>{order.customer}</td>
      <td>{order.total.toFixed(2)}</td>
      <td>{order.status}</td>
    </tr>
  );
});

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const visible = orders.filter(o => o.customer.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <input aria-label="Filter by customer" value={query} onChange={e => setQuery(e.target.value)} />
      <table>
        <tbody>
          {visible.map((o, i) => (
            <OrderRow
              key={i}
              order={o}
              style={{ background: i % 2 ? '#f7f7f7' : 'white' }}
              onSelect={id => setSelectedId(id)}
              selected={selectedId === o.id}
            />
          ))}
        </tbody>
      </table>
    </>
  );
}`,
  criteria: 'Inline style object and inline onSelect arrow create new props every render so memo never bails out, pass setSelectedId directly (stable) and move striping to CSS nth-child or a className string, key={i} on a filtered list reuses rows for different orders, use key={o.id}, clickable <tr> is not focusable or keyboard operable, use a button in a cell or role="grid" with proper keyboard handling (aria-selected is only valid in grid/listbox roles), optionally useMemo/useDeferredValue for filtering'
},
{
  level: 'Medium',
  titleVi: 'Xử lý lỗi nút xuất báo cáo',
  titleEn: 'Report Export Error Handling',
  lang: 'React · TypeScript',
  topic: 'Error Boundaries',
  requirements: 'Users export the current report as a CSV download. If the export fails, an inline error appears next to the button and the report table stays visible. The button cannot trigger a second export while one is running. The download must only navigate to files on our own origin.',
  requirementsVi: 'Người dùng xuất báo cáo hiện tại thành file CSV để tải về. Nếu xuất thất bại, một lỗi inline xuất hiện cạnh nút và bảng báo cáo vẫn hiển thị. Nút không được kích hoạt lần xuất thứ hai khi một lần đang chạy. Việc tải về chỉ được điều hướng tới file trên chính origin của chúng ta.',
  code: `import type * as React from 'react'
declare function ReportTable(props: { reportId: string }): React.ReactElement

import { Component, type ReactNode } from 'react';

class ReportErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>Something went wrong.</p> : this.props.children;
  }
}

function ExportButton({ reportId }: { reportId: string }) {
  async function handleExport() {
    const res = await fetch('/api/reports/' + reportId + '/export', { method: 'POST' });
    const { url } = await res.json();
    window.location.href = url;
  }
  return <button onClick={handleExport}>Export CSV</button>;
}

export function ReportPage({ reportId }: { reportId: string }) {
  return (
    <ReportErrorBoundary>
      <ReportTable reportId={reportId} />
      <ExportButton reportId={reportId} />
    </ReportErrorBoundary>
  );
}`,
  criteria: 'Error boundaries do not catch errors from event handlers or async code, so failures become unhandled rejections with no UI, handle with try/catch and local error state shown inline (role="alert"), check res.ok before parsing, validate the returned url with new URL(url, location.origin) and require same origin (blocks open redirect and javascript: URLs), add pending state and disable the button to prevent duplicate exports, boundary should log via componentDidCatch and wrap only the table so it does not hide the export'
},
{
  level: 'Hard',
  titleVi: 'Đánh giá sản phẩm với use()',
  titleEn: 'Product Reviews with use()',
  lang: 'React · TypeScript',
  topic: 'use() and Suspense',
  requirements: 'The product page shows customer reviews below the product details. Product details must render immediately while reviews load behind a local spinner. Reviews are fetched once per product and can be re-sorted between newest and top rated without refetching. A failed request shows a retryable message only inside the reviews panel. Review bodies are user-generated plain text.',
  requirementsVi: 'Trang sản phẩm hiển thị review của khách hàng bên dưới thông tin sản phẩm. Thông tin sản phẩm phải render ngay trong khi review tải sau một spinner cục bộ. Review được fetch một lần cho mỗi sản phẩm và có thể sắp xếp lại giữa mới nhất và điểm cao nhất mà không fetch lại. Request thất bại chỉ hiển thị thông báo có thể thử lại bên trong panel review. Nội dung review là văn bản thuần do người dùng tạo.',
  code: `'use client';
import type * as React from 'react'
type Product = { id: string; name: string }
declare function ProductDetails(props: { product: Product }): React.ReactElement

import { use, useState } from 'react';

type Review = { id: string; author: string; rating: number; body: string };

function fetchReviews(productId: string): Promise<Review[]> {
  return fetch('/api/products/' + productId + '/reviews').then(r => r.json());
}

function ReviewList({ productId }: { productId: string }) {
  const reviews = use(fetchReviews(productId));
  const [sort, setSort] = useState<'new' | 'top'>('new');
  const sorted = sort === 'top' ? reviews.sort((a, b) => b.rating - a.rating) : reviews;

  return (
    <section>
      <select value={sort} onChange={e => setSort(e.target.value as 'new' | 'top')}>
        <option value="new">Newest</option>
        <option value="top">Top rated</option>
      </select>
      {sorted.map(r => (
        <article key={r.id}>
          <strong>{r.author}</strong> {r.rating}/5
          <div dangerouslySetInnerHTML={{ __html: r.body }} />
        </article>
      ))}
    </section>
  );
}

export function ProductPage({ product }: { product: Product }) {
  return (
    <main>
      <ProductDetails product={product} />
      <ReviewList productId={product.id} />
    </main>
  );
}`,
  criteria: 'XSS: dangerouslySetInnerHTML renders user text, render {r.body} as text (or sanitize), use() with a promise created during render is uncached so every render refetches and re-suspends (loop, sort change refetches), create the promise in a parent/server component or a per-productId cache and pass it down, no Suspense boundary so the whole page suspends, wrap ReviewList in local <Suspense> and an ErrorBoundary with retry (reset key, recreate promise), check r.ok so HTTP errors reject, sort() mutates the cached array (use toSorted or copy), select needs a label'
},
{
  level: 'Hard',
  titleVi: 'Nút thích với cập nhật lạc quan',
  titleEn: 'Optimistic Like Button',
  lang: 'React · TypeScript',
  topic: 'useOptimistic',
  requirements: 'Tapping the heart toggles the like instantly and moves the counter by one in the right direction. After the server confirms, the button keeps showing the confirmed state instead of reverting. If the request fails, the UI rolls back and tells the user. Rapid repeated taps must end in the state matching the last tap. Screen readers must announce whether the post is liked.',
  requirementsVi: 'Chạm vào trái tim sẽ bật tắt like ngay lập tức và thay đổi bộ đếm một đơn vị theo đúng chiều. Sau khi server xác nhận, nút tiếp tục hiển thị trạng thái đã xác nhận thay vì quay lại. Nếu request thất bại, UI rollback và báo cho người dùng. Chạm liên tục nhiều lần phải kết thúc ở trạng thái khớp với lần chạm cuối. Screen reader phải đọc được bài viết đã được like hay chưa.',
  code: `'use client';
import { useOptimistic, useState } from 'react';
import { toggleLike } from './actions';

type Props = { postId: string; initialLiked: boolean; initialCount: number };

export function LikeButton({ postId, initialLiked, initialCount }: Props) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [optimistic, setOptimistic] = useOptimistic(
    { liked, count },
    (state, next: boolean) => ({ liked: next, count: state.count + 1 })
  );

  async function onClick() {
    setOptimistic(!optimistic.liked);
    await toggleLike(postId, !liked);
  }

  return (
    <button onClick={onClick}>
      {optimistic.liked ? '♥' : '♡'} {optimistic.count}
    </button>
  );
}`,
  criteria: 'setOptimistic must run inside a transition or action (startTransition / form action) otherwise React warns and the value reverts immediately, real state (setLiked/setCount) is never updated after the server responds so the UI snaps back, update base state from the server result inside the transition, reducer always adds 1 (unlike must subtract), sending !liked from stale committed state conflicts with optimistic value under rapid taps, compute desired state from optimistic value and make the server call idempotent (set liked=true/false) or serialize/ignore stale responses, try/catch to roll back and show an error toast, aria-pressed plus aria-label for icon-only button, server must derive the user from the session'
},
{
  level: 'Hard',
  titleVi: 'Phòng chat và useEffectEvent',
  titleEn: 'Chat Room Effect Events',
  lang: 'React 19.2 · TypeScript',
  topic: 'useEffectEvent',
  requirements: 'Users join one chat room at a time and can switch rooms from a sidebar. Switching rooms must disconnect from the old room, connect to the new one, and clear the old messages. Changing the theme must not reconnect. A connected toast and one analytics event are emitted per successful connection. Bursts of incoming messages must never be dropped. Replies typed by the user are appended to the list immediately.',
  requirementsVi: 'Người dùng tham gia một phòng chat mỗi lần và có thể đổi phòng từ sidebar. Đổi phòng phải ngắt kết nối phòng cũ, kết nối phòng mới và xóa tin nhắn cũ. Đổi theme không được kết nối lại. Mỗi lần kết nối thành công phát ra một toast và một sự kiện analytics. Các đợt tin nhắn đến dồn dập không bao giờ được bị mất. Tin trả lời người dùng gõ được thêm vào danh sách ngay lập tức.',
  code: `import type * as React from 'react'
type Message = { id: string; text: string }
declare function showToast(text: string, theme: string): void
declare const analytics: { track(event: string, data: Record<string, unknown>): void }
declare function createConnection(roomId: string): {
  on(event: 'connected', handler: () => void): void
  on(event: 'message', handler: (msg: Message) => void): void
  connect(): void
  disconnect(): void
}
declare function MessageList(props: { messages: Message[]; onReply: (msg: Message) => void }): React.ReactElement

import { useEffect, useEffectEvent, useState } from 'react';

type Props = { roomId: string; theme: 'light' | 'dark'; userId: string };

export function ChatRoom({ roomId, theme, userId }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);

  const onConnected = useEffectEvent(() => {
    showToast('Connected to ' + roomId, theme);
    analytics.track('room_joined', { roomId, userId });
  });

  const onMessage = useEffectEvent((msg: Message) => {
    setMessages([...messages, msg]);
  });

  const connect = useEffectEvent(() => {
    const conn = createConnection(roomId);
    conn.on('connected', onConnected);
    conn.on('message', onMessage);
    conn.connect();
    return conn;
  });

  useEffect(() => {
    const conn = connect();
    return () => conn.disconnect();
  }, [connect, onConnected]);

  return <MessageList messages={messages} onReply={onMessage} />;
}`,
  criteria: 'Wrapping the whole connection in useEffectEvent hides the reactive roomId dependency, so switching rooms never reconnects, effect events must not be listed in deps (lint error, identity is not meant to be reactive), effect should depend on [roomId] and create/disconnect the connection itself, keep only non-reactive logic (toast with theme, analytics) in the effect event, setMessages([...messages, msg]) drops messages in bursts, use functional update, reset messages on room change (setMessages([]) in effect or key={roomId}), effect events can only be called from effects and must not be passed to children, onReply needs a normal handler'
},
{
  level: 'Hard',
  titleVi: 'Match Center với Activity',
  titleEn: 'Match Center Activity Tabs',
  lang: 'React 19.2 · TypeScript',
  topic: 'Activity',
  requirements: 'Match Center has a Live tab and a Highlights tab, and switching tabs must keep each tab state. The live socket must be open only while the Live tab is visible and must follow the current matchId. The highlights video must stop playing audio as soon as its tab is hidden. The ticker keeps at most the latest 50 score events. The tab switcher must be operable and understandable with a screen reader.',
  requirementsVi: 'Match Center có tab Live và tab Highlights, và việc chuyển tab phải giữ nguyên state của từng tab. Socket live chỉ được mở khi tab Live hiển thị và phải theo matchId hiện tại. Video highlights phải ngừng phát âm thanh ngay khi tab của nó bị ẩn. Ticker chỉ giữ tối đa 50 sự kiện tỉ số mới nhất. Bộ chuyển tab phải dùng được và dễ hiểu với screen reader.',
  code: `import type * as React from 'react'
type Score = { home: number; away: number }
declare function ScoreTicker(props: { scores: Score[] }): React.ReactElement

import { Activity, useEffect, useRef, useState } from 'react';

function LiveScores({ matchId }: { matchId: string }) {
  const [scores, setScores] = useState<Score[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (socketRef.current) return;
    const ws = new WebSocket('wss://feed.example.com/matches/' + matchId);
    ws.onmessage = e => setScores(prev => [...prev, JSON.parse(e.data)]);
    socketRef.current = ws;
  }, [matchId]);

  return <ScoreTicker scores={scores} />;
}

function Highlights({ src }: { src: string }) {
  return <video src={src} controls />;
}

export function MatchCenter({ matchId, highlightUrl }: { matchId: string; highlightUrl: string }) {
  const [tab, setTab] = useState<'live' | 'video'>('live');
  return (
    <>
      <div>
        <button onClick={() => setTab('live')}>Live</button>
        <button onClick={() => setTab('video')}>Highlights</button>
      </div>
      <Activity mode={tab === 'live' ? 'visible' : 'hidden'}>
        <LiveScores matchId={matchId} />
      </Activity>
      <Activity mode={tab === 'video' ? 'visible' : 'hidden'}>
        <Highlights src={highlightUrl} />
      </Activity>
    </>
  );
}`,
  criteria: 'Effect has no cleanup and the ref guard skips reconnecting, so the socket leaks forever, ignores matchId changes and keeps streaming while hidden, return () => ws.close() and drop the guard (Activity hidden unmounts effects but preserves state, so reconnect on show and resync missed events), hidden Activity keeps DOM with display:none so the video keeps playing, pause it in an effect/useLayoutEffect cleanup via a ref, cap scores with slice(-50), guard JSON.parse and handle onerror/close, tabs need role="tablist"/"tab"/"tabpanel" with aria-selected and aria-controls'
},
{
  level: 'Hard',
  titleVi: 'Bảng xếp hạng dưới React Compiler',
  titleEn: 'Leaderboard Under React Compiler',
  lang: 'React · TypeScript',
  topic: 'React Compiler',
  requirements: 'The leaderboard shows the top 10 players by score with an option to show everyone. Players with equal scores share the same rank. Each row shows how much the score rose since the previous update. The parent owns the players array and reuses it for other widgets, so it must not change. The component must behave correctly with the React Compiler and StrictMode enabled.',
  requirementsVi: 'Bảng xếp hạng hiển thị 10 người chơi điểm cao nhất với tùy chọn hiển thị tất cả. Người chơi bằng điểm có cùng thứ hạng. Mỗi dòng hiển thị điểm đã tăng bao nhiêu kể từ lần cập nhật trước. Component cha sở hữu mảng players và dùng lại nó cho widget khác, nên nó không được thay đổi. Component phải hoạt động đúng khi bật React Compiler và StrictMode.',
  code: `import { useRef, useState } from 'react';

type Player = { id: string; name: string; score: number; country: string };
type Props = { players: Player[]; highlightCountry?: string };

export function Leaderboard({ players, highlightCountry }: Props) {
  const renders = useRef(0);
  renders.current++;
  const [showAll, setShowAll] = useState(false);
  const lastSeen = useRef<Record<string, number>>({});

  const ranked = players.sort((a, b) => b.score - a.score);
  const rows = showAll ? ranked : ranked.slice(0, 10);
  for (const p of rows) p.name = p.name.trim();

  return (
    <div>
      <ol>
        {rows.map((p, i) => {
          const delta = p.score - (lastSeen.current[p.id] ?? p.score);
          lastSeen.current[p.id] = p.score;
          return (
            <li key={p.id} className={p.country === highlightCountry ? 'hl' : undefined}>
              {i + 1}. {p.name} {p.score} {delta > 0 && <span>▲{delta}</span>}
            </li>
          );
        })}
      </ol>
      <button onClick={() => setShowAll(!showAll)}>
        {showAll ? 'Top 10' : 'Show all'}
      </button>
      <small>Rendered {renders.current} times</small>
    </div>
  );
}`,
  criteria: 'sort() mutates the parent-owned props array (other widgets reorder, compiler memoization keyed on the same reference returns stale output), use toSorted or [...players].sort, trimming names mutates player objects, reading and writing refs during render (renders counter, lastSeen delta) is impure, StrictMode double render makes delta 0 and the compiler may skip it, derive previous scores from data (parent provides previousScore) or store snapshot in state/effect after commit, rank must handle ties (same rank for equal scores, not i + 1), use functional setShowAll and aria-expanded on toggle'
},
{
  level: 'Hard',
  titleVi: 'Context phiên đăng nhập và theme',
  titleEn: 'Session and Theme Context',
  lang: 'React · TypeScript',
  topic: 'Context',
  requirements: 'The provider exposes the signed-in user, the theme and the cart count to the whole app. Updating the cart count must not re-render components that only read the theme or the user. Credentials must never appear in URLs, logs or JavaScript-readable storage. An unauthenticated or failed /api/me response must leave the user signed out. Using the hook outside the provider must fail loudly during development.',
  requirementsVi: 'Provider cung cấp user đã đăng nhập, theme và số lượng giỏ hàng cho toàn bộ app. Cập nhật số lượng giỏ hàng không được re-render các component chỉ đọc theme hoặc user. Thông tin đăng nhập không bao giờ được xuất hiện trong URL, log hoặc storage mà JavaScript đọc được. Response /api/me chưa xác thực hoặc thất bại phải giữ user ở trạng thái đăng xuất. Dùng hook bên ngoài provider phải báo lỗi rõ ràng khi development.',
  code: `type User = { id: string; name: string; token: string }

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const AppContext = createContext<any>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetch('/api/me').then(r => r.json()).then(setUser);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/login?email=' + email + '&password=' + password);
    const u = await res.json();
    localStorage.setItem('token', u.token);
    setUser(u);
  };

  return (
    <AppContext.Provider value={{ user, theme, setTheme, cartCount, setCartCount, login }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);`,
  criteria: 'Security first: password in the query string leaks into server/proxy logs and history, send POST with JSON body, token in localStorage is readable by XSS, use an httpOnly Secure SameSite cookie set by the server, check res.ok in /api/me and login so a 401 error body is not stored as the user, value object is recreated every render so every consumer re-renders on any change, split into separate contexts (session, theme, cart) and useMemo/useCallback values, type the context and default to null with a useApp that throws outside the provider, mention encodeURIComponent if params remain'
},
{
  level: 'Hard',
  titleVi: 'Phòng đấu giá trực tiếp',
  titleEn: 'Live Auction Room',
  lang: 'React · TypeScript',
  topic: 'Strict Mode and Effects',
  requirements: 'The auction room shows live bids and the current viewer count for the selected auction. Users can switch auctions without leaving the page. Each real visit to an auction records exactly one analytics event and one viewer join, and leaving the auction releases the viewer slot. Bids from a previous auction must never appear in the current one. The component must behave identically with StrictMode on and off, in development and production.',
  requirementsVi: 'Phòng đấu giá hiển thị các lượt bid trực tiếp và số người đang xem của phiên đấu giá được chọn. Người dùng có thể chuyển phiên đấu giá mà không rời khỏi trang. Mỗi lượt truy cập thật vào một phiên ghi nhận đúng một sự kiện analytics và một lượt viewer join, và rời khỏi phiên sẽ giải phóng chỗ viewer đó. Bid của phiên trước không bao giờ được xuất hiện trong phiên hiện tại. Component phải hoạt động giống hệt nhau khi bật và tắt StrictMode, ở cả development và production.',
  code: `declare const analytics: { track(event: string, data: Record<string, unknown>): void }

import { useEffect, useRef, useState } from 'react';

type Bid = { id: string; amount: number; at: number };

let visitCount = 0;

export function AuctionRoom({ auctionId, userId }: { auctionId: string; userId: string }) {
  const [bids, setBids] = useState<Bid[]>([]);
  const [viewers, setViewers] = useState(0);
  const didInit = useRef(false);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    visitCount++;
    analytics.track('auction_viewed', { auctionId, userId, visit: visitCount });
    fetch('/api/auctions/' + auctionId + '/viewers', { method: 'POST' });
  }, []);

  useEffect(() => {
    const ws = new WebSocket('wss://bids.example.com/auctions/' + auctionId);
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'bid') setBids(b => [msg.bid, ...b]);
      if (msg.type === 'viewers') setViewers(msg.count);
    };
  }, [auctionId]);

  return (
    <section>
      <p>{viewers} watching</p>
      <ol>
        {bids.map(b => <li key={b.id}>\${b.amount}</li>)}
      </ol>
    </section>
  );
}`,
  criteria: 'WebSocket effect has no cleanup, so StrictMode opens two sockets (every bid shown twice) and switching auctions keeps the old socket pushing old bids into the new room, return () => ws.close() and reset bids on auctionId change (or key={auctionId}), the didInit ref plus empty deps hides the StrictMode double run instead of fixing it and never re-runs when auctionId changes, so later auctions get no analytics or viewer join, the viewer POST has no matching leave so counts only grow, make join/leave symmetric in effect setup/cleanup or move presence to the socket server, module-level visitCount is shared across instances and SSR requests, analytics should be keyed per auctionId/visit and deduped server-side, dedupe bids by id, StrictMode double-invocation is a dev signal of non-idempotent effects that also bite in production (remounts, Activity, fast refresh)'
},
{
  level: 'Hard',
  titleVi: 'Lọc sản phẩm với dữ liệu lớn',
  titleEn: 'Large Catalog Search Filtering',
  lang: 'React · TypeScript',
  topic: 'useDeferredValue',
  requirements: 'The catalog has about ten thousand products and is filtered by fuzzy matching on name and description. Typing must stay responsive on low-end laptops with no dropped keystrokes. Results must update when either the query or the products prop changes. The match count is announced to screen reader users. Stale results are visibly dimmed while the list catches up.',
  requirementsVi: 'Catalog có khoảng mười nghìn sản phẩm và được lọc bằng fuzzy matching trên tên và mô tả. Việc gõ phải luôn mượt trên laptop cấu hình thấp và không mất phím nào. Kết quả phải cập nhật khi query hoặc prop products thay đổi. Số kết quả khớp được thông báo cho người dùng screen reader. Kết quả cũ được làm mờ rõ ràng trong khi danh sách đang cập nhật.',
  code: `declare function fuzzyMatch(text: string, query: string): boolean

import { startTransition, useDeferredValue, useState, type ChangeEvent } from 'react';

type Product = { id: string; name: string; description: string };

export function ProductSearch({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(products);
  const deferred = useDeferredValue(results);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
    const matches = products.filter(p => fuzzyMatch(p.name + ' ' + p.description, e.target.value));
    startTransition(() => {
      setResults(matches);
    });
  }

  return (
    <>
      <input value={query} onChange={onChange} placeholder="Search products" />
      <p>{results.length} results</p>
      <ResultsList items={deferred} query={query} />
    </>
  );
}

function ResultsList({ items, query }: { items: Product[]; query: string }) {
  return (
    <ul>
      {items.map(p => (
        <li key={p.id}><Highlight text={p.name} term={query} /></li>
      ))}
    </ul>
  );
}`,
  criteria: 'Filtering 10k items runs synchronously in the event handler so startTransition only defers the state update and input still blocks (INP), results stored in state is derived data and goes stale when products changes, derive with useMemo from useDeferredValue(query) and products, ResultsList is not memoized and receives the urgent query so all rows re-render every keystroke, memo(ResultsList) and pass the deferred query, double deferral of results is pointless, isStale = query !== deferredQuery for dimming, input needs a label (placeholder is not one), count in aria-live="polite" region, mention virtualization for long lists'
},
{
  level: 'Hard',
  titleVi: 'Store feature flag',
  titleEn: 'Feature Flag Store Hooks',
  lang: 'React · TypeScript',
  topic: 'useSyncExternalStore',
  requirements: 'Feature flags are pushed from a WebSocket into a module-level store. Components read either a single flag or the full flag map and must re-render when flags change. Every component must see the same flag values within a single render, even during concurrent rendering. Unmounted components must not keep subscriptions. The hooks are also used in server-rendered pages, where every flag defaults to false.',
  requirementsVi: 'Feature flag được đẩy từ WebSocket vào một store ở cấp module. Component đọc một flag đơn lẻ hoặc toàn bộ map flag và phải re-render khi flag thay đổi. Mọi component phải thấy cùng giá trị flag trong một lần render, kể cả khi concurrent rendering. Component đã unmount không được giữ subscription. Các hook cũng được dùng trong trang server-rendered, nơi mọi flag mặc định là false.',
  code: `declare const socket: { on(event: 'flags', handler: (flags: Flags) => void): void }

import { useEffect, useState, useSyncExternalStore } from 'react';

type Flags = Record<string, boolean>;

const store = {
  flags: {} as Flags,
  listeners: new Set<() => void>(),
  set(next: Flags) {
    Object.assign(this.flags, next);
    this.listeners.forEach(l => l());
  },
};

export function useFlag(name: string) {
  const [value, setValue] = useState(store.flags[name]);
  useEffect(() => {
    store.listeners.add(() => setValue(store.flags[name]));
  }, []);
  return value;
}

export function useFlags() {
  return useSyncExternalStore(
    cb => {
      store.listeners.add(cb);
      return () => store.listeners.delete(cb);
    },
    () => ({ ...store.flags }),
  );
}

socket.on('flags', (next: Flags) => store.set(next));`,
  criteria: 'useFlag subscribes in an effect with no cleanup (leak, setState after unmount), captures a stale name, misses updates between render and subscribe and can tear in concurrent rendering, rewrite on useSyncExternalStore with getSnapshot = () => store.flags[name] ?? false, getSnapshot in useFlags returns a new object every call which triggers an infinite loop / "should be cached" error, store.set mutates in place so snapshots never change identity, replace immutably (flags = { ...flags, ...next }) and return the same reference, define subscribe outside the component to avoid resubscribing every render, add getServerSnapshot returning defaults (false) to avoid SSR error and hydration mismatch, consider a selector to limit re-renders'
},
{
  level: 'Hard',
  titleVi: 'Tải dữ liệu dashboard nhóm',
  titleEn: 'Team Dashboard Loading',
  lang: 'React · TypeScript',
  topic: 'Suspense Data Loading',
  requirements: 'The team dashboard loads the team, its members and the recent activity from three independent endpoints. All three requests must start in parallel as soon as the dashboard renders. The header and member list should appear as soon as their data arrives, without waiting for the activity feed. A failed request shows an error only for its section and can be retried. The activity section shows the latest 50 events with a link to load more.',
  requirementsVi: 'Dashboard nhóm tải thông tin nhóm, thành viên và hoạt động gần đây từ ba endpoint độc lập. Cả ba request phải bắt đầu song song ngay khi dashboard render. Header và danh sách thành viên nên hiển thị ngay khi dữ liệu của chúng về, không chờ activity feed. Request thất bại chỉ hiển thị lỗi cho phần của nó và có thể thử lại. Phần activity hiển thị 50 sự kiện mới nhất kèm link tải thêm.',
  code: `import type * as React from 'react'
type Team = { id: string; name: string }
type Member = { id: string; name: string }
type TeamEvent = { id: string; summary: string }
declare function PageSpinner(): React.ReactElement
declare function MemberList(props: { members: Member[] }): React.ReactElement
declare function EventList(props: { events: TeamEvent[] }): React.ReactElement

import { Suspense, use } from 'react';

const cache = new Map<string, Promise<any>>();
function getData<T>(url: string): Promise<T> {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => r.json()));
  return cache.get(url)!;
}

export default function Dashboard({ teamId }: { teamId: string }) {
  return (
    <Suspense fallback={<PageSpinner />}>
      <TeamHeader teamId={teamId} />
    </Suspense>
  );
}

function TeamHeader({ teamId }: { teamId: string }) {
  const team = use(getData<Team>('/api/teams/' + teamId));
  return (
    <>
      <h1>{team.name}</h1>
      <Members teamId={teamId} />
    </>
  );
}

function Members({ teamId }: { teamId: string }) {
  const members = use(getData<Member[]>('/api/teams/' + teamId + '/members'));
  return (
    <>
      <MemberList members={members} />
      <ActivityFeed teamId={teamId} />
    </>
  );
}

function ActivityFeed({ teamId }: { teamId: string }) {
  const events = use(getData<TeamEvent[]>('/api/teams/' + teamId + '/activity?limit=1000'));
  return <EventList events={events} />;
}`,
  criteria: 'Each request only starts after its parent resolves (waterfall of three round trips), kick off all three promises in Dashboard (or a server component/loader) and pass them down, one Suspense boundary blanks the whole page until the slowest request, add nested Suspense boundaries per section so header/members stream first, no ErrorBoundary per section, r.ok not checked and rejected promises stay cached forever so retry is impossible, evict on failure and on retry/reset, unbounded global cache never invalidated after mutations, limit=1000 should be 50 with cursor pagination'
},
{
  level: 'Hard',
  titleVi: 'Sắp xếp lại thẻ Kanban',
  titleEn: 'Kanban Card Reordering',
  lang: 'React · TypeScript',
  topic: 'Drag and Drop',
  requirements: 'Users reorder cards in a column by dragging them with mouse, pen or touch. Card titles can be edited inline, and an edit must stay with its card after reordering. When a drag ends, the parent receives the final order exactly once. Keyboard users can move a focused card up or down, and every move is announced to screen readers. Dragging must stay smooth even though each card renders an expensive preview.',
  requirementsVi: 'Người dùng sắp xếp lại các thẻ trong một cột bằng cách kéo bằng chuột, bút hoặc cảm ứng. Tiêu đề thẻ có thể sửa trực tiếp, và nội dung đã sửa phải đi theo thẻ của nó sau khi sắp xếp lại. Khi kết thúc kéo, component cha nhận thứ tự cuối cùng đúng một lần. Người dùng bàn phím có thể di chuyển thẻ đang focus lên hoặc xuống, và mỗi lần di chuyển được thông báo cho screen reader. Việc kéo phải luôn mượt dù mỗi thẻ render một preview tốn kém.',
  code: `import type * as React from 'react'
declare function CardPreview(props: { markdown: string }): React.ReactElement

import { useState } from 'react';

type Card = { id: string; title: string; body: string };
type Props = { initial: Card[]; onReorder: (ids: string[]) => void };

export function KanbanColumn({ initial, onReorder }: Props) {
  const [cards, setCards] = useState(initial);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function handlePointerDown(i: number) {
    setDragIndex(i);
    window.addEventListener('pointerup', () => {
      onReorder(cards.map(c => c.id));
      setDragIndex(null);
    });
  }

  function handlePointerEnter(i: number) {
    if (dragIndex === null || dragIndex === i) return;
    const [moved] = cards.splice(dragIndex, 1);
    cards.splice(i, 0, moved);
    setCards(cards);
    setDragIndex(i);
  }

  return (
    <ul>
      {cards.map((card, i) => (
        <li
          key={i}
          onPointerDown={() => handlePointerDown(i)}
          onPointerEnter={() => handlePointerEnter(i)}
          className={dragIndex === i ? 'dragging' : undefined}
        >
          <input defaultValue={card.title} aria-label="Card title" />
          <CardPreview markdown={card.body} />
        </li>
      ))}
    </ul>
  );
}`,
  criteria: 'key={i} keeps uncontrolled inputs (and CardPreview state) at positions, so typed titles jump to other cards after a move, use key={card.id}, splice mutates state that also aliases the initial prop and setCards(cards) passes the same reference, copy with toSpliced or a new array via functional update, pointerup handler closes over cards from pointerdown so onReorder sends the original order, listener is added on every press without { once: true } so it fires multiple times, read latest order from a ref or compute in the up handler, use setPointerCapture and handle pointercancel, keyboard alternative (buttons or Alt+Arrow on focusable card) with focus kept on the moved card, aria-live region announcing "moved to position n of m", memo(CardPreview) with stable keys and startTransition/useDeferredValue for the heavy re-render while the drag indicator stays urgent'
},
{
  level: 'Hard',
  titleVi: 'Trang chi tiết hóa đơn',
  titleEn: 'Invoice Detail Page',
  lang: 'React · TypeScript',
  topic: 'Error Recovery',
  requirements: 'The invoice page shows one invoice and lets finance staff mark it as paid. If loading fails, a fallback offers a Retry button that actually fetches the invoice again. Navigating to a different invoice must clear any previous error. A failed Mark as paid request shows an error to the user instead of failing silently. Error reports sent to logging may include the user ID but no other personal data.',
  requirementsVi: 'Trang hóa đơn hiển thị một hóa đơn và cho phép nhân viên tài chính đánh dấu đã thanh toán. Nếu tải thất bại, một fallback cung cấp nút Retry thực sự fetch lại hóa đơn. Chuyển sang một hóa đơn khác phải xóa mọi lỗi trước đó. Request Mark as paid thất bại phải hiển thị lỗi cho người dùng thay vì thất bại âm thầm. Báo cáo lỗi gửi tới logging có thể chứa user ID nhưng không chứa dữ liệu cá nhân nào khác.',
  code: `import type * as React from 'react'
type Invoice = { number: string; total: number }
type User = { id: string; email: string }
declare const logger: { error(message: string, details: unknown): void }
declare function Spinner(): React.ReactElement

import { Component, Suspense, use, type ErrorInfo, type ReactNode } from 'react';

const cache = new Map<string, Promise<Invoice>>();
function loadInvoice(id: string) {
  if (!cache.has(id)) cache.set(id, fetch('/api/invoices/' + id).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))));
  return cache.get(id)!;
}

type BoundaryProps = { user: User; children: ReactNode };
class InvoiceBoundary extends Component<BoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error('invoice crash', { error, user: this.props.user, stack: info.componentStack });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return <div role="alert"><p>{this.state.error.message}</p>
      <button onClick={() => this.setState({ error: null })}>Retry</button></div>;
  }
}

function InvoiceDetail({ id }: { id: string }) {
  const invoice = use(loadInvoice(id));
  async function markPaid() {
    const res = await fetch('/api/invoices/' + id + '/pay', { method: 'POST' });
    if (!res.ok) throw new Error('Payment update failed');
  }
  return <section><h2>{invoice.number}</h2><p>{invoice.total}</p>
    <button onClick={markPaid}>Mark as paid</button></section>;
}

export function InvoicePage({ invoiceId, user }: { invoiceId: string; user: User }) {
  return (
    <InvoiceBoundary user={user}>
      <Suspense fallback={<Spinner />}>
        <InvoiceDetail id={invoiceId} />
      </Suspense>
    </InvoiceBoundary>
  );
}`,
  criteria: 'Logging the whole user object in componentDidCatch sends PII (email, name, address) to the logging vendor, log only user.id and sanitized error info, Retry clears boundary state but the cache still holds the rejected promise so it throws again immediately, evict the cache entry on failure or before reset, the boundary never resets when invoiceId changes so the error persists across navigation, use key={invoiceId} or resetKeys compared in componentDidUpdate, errors thrown in the async markPaid handler are not caught by error boundaries (unhandled rejection, silent failure), use local error state with role="alert" or rethrow via setState(() => { throw err }) / react-error-boundary showBoundary, add pending state to block double submits and refresh/invalidate the invoice after success, show a friendly message instead of raw error.message'
}
]
