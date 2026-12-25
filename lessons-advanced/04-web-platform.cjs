module.exports = [
{
  level: 'Medium',
  titleVi: 'Hộp thoại xác nhận xoá',
  titleEn: 'Delete Confirmation Dialog',
  lang: 'React',
  topic: 'Accessibility',
  requirements: 'Clicking the delete control opens a confirmation dialog that blocks interaction with the rest of the page. Keyboard and screen reader users must be able to open the dialog, and focus must move into it. Pressing Escape or Cancel closes the dialog and returns focus to the control that opened it. Every control must have an accessible name, and the dialog must be announced with its heading.',
  requirementsVi: 'Bấm vào nút xoá sẽ mở một dialog xác nhận chặn tương tác với phần còn lại của trang. Người dùng bàn phím và screen reader phải mở được dialog, và focus phải chuyển vào bên trong. Nhấn Escape hoặc Cancel sẽ đóng dialog và trả focus về control đã mở nó. Mọi control phải có accessible name, và dialog phải được đọc kèm tiêu đề của nó.',
  code: `import { TrashIcon, XIcon } from './icons'

import { useRef } from 'react'

export function DeleteProject({ onDelete }: { onDelete: () => Promise<void> }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  function open() {
    dialogRef.current?.show()
  }

  function close() {
    dialogRef.current?.close()
  }

  return (
    <>
      <div className="icon-btn danger" onClick={open}>
        <TrashIcon />
      </div>
      <dialog ref={dialogRef} className="confirm">
        <button className="dialog-x" onClick={close}>
          <XIcon />
        </button>
        <h2>Delete this project?</h2>
        <p>All boards and files will be removed permanently.</p>
        <button onClick={close}>Cancel</button>
        <button onClick={async () => { await onDelete(); close() }}>Delete</button>
      </dialog>
    </>
  )
}`,
  criteria: 'Replace show() with showModal() so the page behind becomes inert with a backdrop and Escape closes natively, replace the clickable div with a real <button> (focusable, Enter/Space, no role/tabIndex hacks) with aria-label "Delete project", give the icon-only close button an aria-label, link the heading via aria-labelledby, return focus to the trigger on close (native restore needs a focusable trigger; store a ref as fallback), handle onDelete failure and pending state to avoid double delete, mention initial focus on Cancel for destructive actions'
},
{
  level: 'Medium',
  titleVi: 'Lỗi trường form đăng ký',
  titleEn: 'Signup Field Errors',
  lang: 'React',
  topic: 'Forms · Accessibility',
  requirements: 'Each field has a persistent visible label that stays after the user types. Validation runs on submit, and every invalid field must be announced to assistive technology together with its error message. Focus moves to the first invalid field after a failed submit. The password rule must remain available to screen reader users while typing.',
  requirementsVi: 'Mỗi trường có một label hiển thị cố định, vẫn còn sau khi người dùng gõ. Validation chạy khi submit, và mọi trường không hợp lệ phải được thông báo cho assistive technology kèm theo thông báo lỗi. Focus chuyển đến trường lỗi đầu tiên sau khi submit thất bại. Quy tắc mật khẩu phải luôn sẵn có cho người dùng screen reader trong khi gõ.',
  code: `import type * as React from 'react'

import { useState } from 'react'

type Errors = { email?: string; password?: string }

export function SignupForm({ onSubmit }: { onSubmit: (v: { email: string; password: string }) => void }) {
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email'))
    const password = String(data.get('password'))
    const next: Errors = {}
    if (!email.includes('@')) next.email = 'Enter a valid email'
    if (password.length < 12) next.password = 'Use at least 12 characters'
    setErrors(next)
    if (Object.keys(next).length === 0) onSubmit({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <input name="email" type="email" placeholder="Email" />
      {errors.email && <span className="error">{errors.email}</span>}
      <input name="password" type="password" placeholder="Password (12+ characters)" />
      {errors.password && <span className="error red">{errors.password}</span>}
      <button type="submit">Create account</button>
    </form>
  )
}`,
  criteria: 'Placeholder is not a label (disappears, low contrast) so add <label htmlFor> with ids, set aria-invalid on invalid inputs, link error and hint text via aria-describedby with stable ids, keep the 12-character rule as persistent hint text instead of placeholder, move focus to the first invalid field after submit (ref or form.elements), optionally an error summary or role=alert/live region, error must not rely on red color only, add autoComplete (email, new-password), trim email and note includes("@") is weak validation'
},
{
  level: 'Medium',
  titleVi: 'Test toast tự ẩn với fake timers',
  titleEn: 'Toast Auto-Dismiss Test',
  lang: 'React · Testing',
  topic: 'Testing Library',
  requirements: 'The test verifies that clicking Save shows a success toast that disappears after 5 seconds. It must run deterministically with fake timers and finish in milliseconds. Assertions must fail when the toast never appears and pass only after the toast is gone. Timers must be restored so later tests in the file are not affected.',
  requirementsVi: 'Test kiểm tra rằng bấm Save sẽ hiện toast thành công và toast biến mất sau 5 giây. Test phải chạy ổn định với fake timers và hoàn tất trong vài mili giây. Các assertion phải fail khi toast không bao giờ xuất hiện và chỉ pass sau khi toast đã biến mất. Timers phải được khôi phục để các test sau trong file không bị ảnh hưởng.',
  code: `import { describe, it, beforeEach, jest, expect } from '@jest/globals'
import '@testing-library/jest-dom'

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsPage } from './SettingsPage'

describe('SettingsPage toast', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  it('shows and auto-dismisses the saved toast', async () => {
    const user = userEvent.setup()
    render(<SettingsPage />)

    user.click(screen.getByText('Save'))

    expect(screen.queryByRole('status')).toBeDefined()

    jest.advanceTimersByTime(5000)

    expect(screen.queryByText('Saved')).toBeNull()
  })
})`,
  criteria: 'userEvent.setup() needs { advanceTimers: jest.advanceTimersByTime } or it hangs under fake timers, user.click must be awaited, queryByRole(...).toBeDefined() always passes because null is defined so use await findByRole("status") / getByRole with toHaveTextContent("Saved"), wrap timer advance in act (or rely on RTL async utils) so state updates flush, assert absence with expect(queryByRole(...)).not.toBeInTheDocument() or waitForElementToBeRemoved, use getByRole("button", { name: "Save" }) instead of getByText, add afterEach jest.runOnlyPendingTimers + jest.useRealTimers, optionally assert toast still present just before 5000ms'
},
{
  level: 'Medium',
  titleVi: 'Markup trang marketing',
  titleEn: 'Marketing Page Markup',
  lang: 'HTML',
  topic: 'Semantic HTML',
  requirements: 'The marketing page must be understandable to search engines and screen reader users from its markup alone. Landmarks let users jump directly to the navigation, the main content and the footer. The page has exactly one main heading, and section headings follow a logical outline without skipped levels. Links navigate to other pages, while actions on the current page use controls that work from the keyboard. Informative images are described, decorative images are ignored by assistive technology, and the page renders correctly on mobile in its declared language.',
  requirementsVi: 'Trang marketing phải dễ hiểu đối với search engine và người dùng screen reader chỉ từ markup. Landmark cho phép người dùng nhảy thẳng tới phần điều hướng, nội dung chính và footer. Trang có đúng một tiêu đề chính, và các heading của từng phần tuân theo dàn ý logic, không nhảy cấp. Link dùng để chuyển sang trang khác, còn các hành động trên trang hiện tại dùng control hoạt động được bằng bàn phím. Ảnh mang thông tin phải được mô tả, ảnh trang trí phải được assistive technology bỏ qua, và trang hiển thị đúng trên mobile với ngôn ngữ đã khai báo.',
  code: `<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="/css/site.css">
</head>
<body>
  <div class="header">
    <img src="/img/logo.svg" class="logo">
    <div class="menu">
      <div class="menu-item" onclick="location.href='/pricing'">Pricing</div>
      <div class="menu-item" onclick="location.href='/docs'">Docs</div>
      <a href="#" onclick="openSignupModal()">Sign up</a>
    </div>
  </div>
  <div class="content">
    <h1>Acme Planner</h1>
    <div class="post">
      <h1>Ship your roadmap on time</h1>
      <h4>Why teams switch</h4>
      <table class="layout" width="100%">
        <tr>
          <td><img src="/img/boards-screenshot.png"></td>
          <td><p>Boards keep every task visible to the whole team.</p></td>
        </tr>
        <tr>
          <td><img src="/img/swoosh.png" alt="swoosh divider image"></td>
          <td><p>Reports show progress at a glance.</p></td>
        </tr>
      </table>
      <div class="cta" onclick="location.href='/signup'">Start free trial</div>
    </div>
  </div>
  <div class="footer">© Acme Inc · <span onclick="location.href='/privacy'">Privacy</span></div>
</body>
</html>`,
  criteria: 'Missing <!doctype html>, lang on <html>, <title>, meta viewport and meta description (SEO, screen reader pronunciation, mobile rendering), replace div soup with <header>, <nav aria-label>, <main>, <article>/<section> and <footer> landmarks, navigation items and the CTA/Privacy are divs/spans with onclick so they are not focusable, not announced as links and not crawlable, use <a href> for navigation, href="#" with onclick for opening a modal should be a <button type="button">, two <h1> elements and a skip from h1 to h4 break the outline so keep one h1 and use h2 for sections, layout table should be CSS grid/flex (or role="presentation" at minimum), logo needs alt text naming the brand (or the link home), informative screenshot needs a meaningful alt, decorative swoosh needs alt="" (or CSS background) instead of descriptive alt, optionally add a skip link, prioritize keyboard-inaccessible navigation and missing lang/viewport over style'
},
{
  level: 'Medium',
  titleVi: 'Link website trên hồ sơ',
  titleEn: 'Profile Website Link',
  lang: 'React',
  topic: 'XSS',
  requirements: 'Users can add a personal website to their public profile, and visitors see it as a clickable link. Only http and https links may be rendered as clickable. The link opens in a new tab without giving the destination page access to the profile page. The display name is shown as plain text exactly as the user typed it.',
  requirementsVi: 'Người dùng có thể thêm website cá nhân vào hồ sơ công khai, và khách truy cập thấy nó dưới dạng link bấm được. Chỉ link http và https mới được render thành link bấm được. Link mở trong tab mới mà không cho trang đích truy cập vào trang hồ sơ. Tên hiển thị được hiện dưới dạng plain text đúng như người dùng đã gõ.',
  code: `type Profile = { displayName: string; website: string; bio: string }

export function ProfileHeader({ profile }: { profile: Profile }) {
  const href = profile.website.startsWith('http')
    ? profile.website
    : profile.website.includes(':')
      ? profile.website
      : 'https://' + profile.website

  return (
    <header className="profile">
      <h1 dangerouslySetInnerHTML={{ __html: profile.displayName }} />
      <p>{profile.bio}</p>
      <a href={href} target="_blank">
        {profile.website}
      </a>
    </header>
  )
}`,
  criteria: 'Stored XSS via dangerouslySetInnerHTML on displayName is the top severity, render {profile.displayName} as text, href allows javascript:/data: URLs because any value containing ":" passes and startsWith("http") also accepts "httpx:", parse with new URL() and allowlist protocol === "http:" || "https:" otherwise render plain text, add rel="noopener noreferrer" (plus ugc nofollow for user content) to target=_blank, validate on the server too since client checks are bypassable, mention CSP as defense in depth, handle empty or malformed website'
},
{
  level: 'Medium',
  titleVi: 'Test lịch sử đơn hàng bất đồng bộ',
  titleEn: 'Order History Async Test',
  lang: 'React · Testing',
  topic: 'Testing Library',
  requirements: 'The test checks that the order history page loads orders from the API and that selecting the Shipped filter shows only shipped orders. It must wait for asynchronous data the way a user would and fail with a useful message if the data never appears. The empty-state message must not be shown once orders exist. Queries should reflect how users find elements on the page.',
  requirementsVi: 'Test kiểm tra rằng trang lịch sử đơn hàng tải đơn từ API và việc chọn bộ lọc Shipped chỉ hiển thị các đơn đã giao. Test phải chờ dữ liệu bất đồng bộ giống cách người dùng chờ và fail với thông báo hữu ích nếu dữ liệu không bao giờ xuất hiện. Thông báo trạng thái rỗng không được hiển thị khi đã có đơn hàng. Các query phải phản ánh cách người dùng tìm phần tử trên trang.',
  code: `import { test, expect } from '@jest/globals'
import '@testing-library/jest-dom'

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { act } from 'react'
import { OrderHistory } from './OrderHistory'

test('loads and filters orders', async () => {
  const { container } = render(<OrderHistory customerId="c-42" />)

  await waitFor(() => {
    fireEvent.click(screen.getByTestId('filter-shipped'))
    expect(screen.getByText('Order #1001')).toBeInTheDocument()
  })

  await act(async () => {
    expect(container.querySelectorAll('li.order-row').length).toBe(2)
  })

  expect(screen.queryByText('Order #1002')).toBeInTheDocument()
  expect(screen.getByText('No orders yet')).toBeNull()
})`,
  criteria: 'Side effect inside waitFor fires the click on every retry so move it out, first await screen.findByText / findByRole for loaded data, then await user.click from userEvent.setup() instead of fireEvent, use getByRole("button" or "radio", { name: /shipped/i }) instead of getByTestId, replace container.querySelectorAll with getAllByRole("listitem") or within(list), remove needless act wrapper, queryBy for a presence assertion should be getBy, getByText for absence throws instead of returning null so use expect(queryByText(...)).not.toBeInTheDocument(), assert a non-shipped order disappears after filtering, rely on MSW or a mocked API for deterministic data'
},
{
  level: 'Medium',
  titleVi: 'Bộ lọc danh sách hoá đơn',
  titleEn: 'Invoice List Filters',
  lang: 'TanStack Query',
  topic: 'Data Fetching',
  requirements: 'The invoice list shows invoices for the selected status and refetches when the status changes. Previously viewed statuses should display cached data instantly while refreshing in the background. Users can rename an invoice inline, and the list must reflect server changes after a refetch. Invoices must not be fetched until an account is selected.',
  requirementsVi: 'Danh sách hoá đơn hiển thị các hoá đơn theo trạng thái được chọn và refetch khi trạng thái thay đổi. Các trạng thái đã xem trước đó phải hiển thị dữ liệu cache ngay lập tức trong khi làm mới ở nền. Người dùng có thể đổi tên hoá đơn ngay trên dòng, và danh sách phải phản ánh thay đổi từ server sau khi refetch. Không được fetch hoá đơn cho đến khi một account được chọn.',
  code: `import type * as React from 'react'
type Invoice = { id: string; name: string }
type Status = 'open' | 'paid'
declare function fetchInvoices(accountId: string, status: Status): Promise<Invoice[]>
declare function Spinner(): React.ReactElement
declare function StatusTabs(props: { value: Status; onChange: (status: Status) => void }): React.ReactElement
declare function InvoiceRow(props: { invoice: Invoice; onRename: (name: string) => void }): React.ReactElement

import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

export function InvoiceList({ accountId }: { accountId?: string }) {
  const [status, setStatus] = useState<'open' | 'paid'>('open')
  const { data, isPending } = useQuery({
    queryKey: ['invoices', accountId],
    queryFn: () => fetchInvoices(accountId!, status),
  })
  const [rows, setRows] = useState<Invoice[]>([])

  useEffect(() => {
    if (data && rows.length === 0) setRows(data)
  }, [data])

  function rename(id: string, name: string) {
    setRows(rs => rs.map(r => (r.id === id ? { ...r, name } : r)))
  }

  if (isPending) return <Spinner />
  return (
    <>
      <StatusTabs value={status} onChange={setStatus} />
      {rows.map(r => (
        <InvoiceRow key={r.id} invoice={r} onRename={name => rename(r.id, name)} />
      ))}
    </>
  )
}`,
  criteria: 'status is missing from queryKey so changing tabs never refetches and caches one status under the wrong key, use ["invoices", accountId, status], add enabled: !!accountId instead of fetching with undefined (note isPending stays true while disabled so render a select-account state), copying data into useState only once makes the list stale after refetch or status change so render data directly, implement rename with useMutation that PATCHes the server then invalidateQueries(["invoices", accountId]) or setQueryData, optional placeholderData: keepPreviousData to avoid spinner flashes, mention staleTime default 0 vs gcTime for cached tabs, handle isError'
},
{
  level: 'Medium',
  titleVi: 'Store huy hiệu giỏ hàng',
  titleEn: 'Cart Badge Store',
  lang: 'Zustand',
  topic: 'State Management',
  requirements: 'The header badge shows the number of items in the cart and the subtotal. The badge must only re-render when the item count or subtotal actually changes. Adding an item that is already in the cart increases its quantity. The subtotal must always match the items in the cart.',
  requirementsVi: 'Huy hiệu trên header hiển thị số lượng sản phẩm trong giỏ và tạm tính. Huy hiệu chỉ được re-render khi số lượng hoặc tạm tính thực sự thay đổi. Thêm một sản phẩm đã có trong giỏ sẽ tăng số lượng của nó. Tạm tính phải luôn khớp với các sản phẩm trong giỏ.',
  code: `import { create } from 'zustand'

type Item = { sku: string; price: number; qty: number }
type CartState = {
  items: Item[]
  subtotal: number
  add: (item: Omit<Item, 'qty'>) => void
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  subtotal: 0,
  add: item => {
    const items = get().items
    const existing = items.find(i => i.sku === item.sku)
    if (existing) {
      existing.qty += 1
      set({ items })
    } else {
      set({ items: [...items, { ...item, qty: 1 }], subtotal: get().subtotal + item.price })
    }
  },
}))

export function CartBadge() {
  const { count, subtotal } = useCart(s => ({
    count: s.items.reduce((n, i) => n + i.qty, 0),
    subtotal: s.subtotal,
  }))
  return <span className="badge">{count} · \${subtotal.toFixed(2)}</span>
}`,
  criteria: 'Selector returns a new object every call so the badge re-renders on every store change and in Zustand v5 can trigger an infinite loop (getSnapshot must be cached), use useShallow or two primitive selectors, mutating existing.qty and setting the same array reference means subscribers see no change, update immutably with map and a new object, subtotal is stored derived state and is not updated on the increment path so it drifts, derive subtotal and count from items in selectors instead, use set(state => ...) functional updates, consider money in cents to avoid float error'
},
{
  level: 'Hard',
  titleVi: 'Combobox gợi ý địa chỉ',
  titleEn: 'Address Autocomplete Combobox',
  lang: 'React',
  topic: 'Accessibility',
  requirements: 'The address field suggests matches as the user types, and suggestions come from a remote API. Keyboard users can move through suggestions with the arrow keys, select one with Enter, and dismiss the list with Escape while focus stays in the input. Screen readers must announce the highlighted option and how many results are available. Suggestions must always correspond to the latest text in the input. Fewer than three characters shows no suggestions.',
  requirementsVi: 'Trường địa chỉ gợi ý kết quả khi người dùng gõ, và gợi ý đến từ một API từ xa. Người dùng bàn phím có thể di chuyển qua các gợi ý bằng phím mũi tên, chọn bằng Enter, và đóng danh sách bằng Escape trong khi focus vẫn ở input. Screen reader phải đọc option đang được highlight và số lượng kết quả có sẵn. Gợi ý phải luôn tương ứng với nội dung mới nhất trong input. Gõ ít hơn ba ký tự thì không hiển thị gợi ý.',
  code: `type Address = { id: string; label: string }

import { useEffect, useState } from 'react'

export function AddressAutocomplete({ onSelect }: { onSelect: (a: Address) => void }) {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<Address[]>([])
  const [active, setActive] = useState(-1)

  useEffect(() => {
    if (text.length < 3) return
    fetch('/api/addresses?q=' + text)
      .then(r => r.json())
      .then(setOptions)
  }, [text])

  return (
    <div className="autocomplete">
      <input
        value={text}
        placeholder="Start typing your address"
        onChange={e => { setText(e.target.value); setActive(-1) }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') setActive(a => a + 1)
          if (e.key === 'ArrowUp') setActive(a => a - 1)
        }}
      />
      {options.length > 0 && (
        <ul className="suggestions">
          {options.map((o, i) => (
            <li key={o.id} className={i === active ? 'active' : ''} onClick={() => onSelect(o)}>
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}`,
  criteria: 'Race condition: out-of-order responses overwrite newer results, use AbortController in effect cleanup or an ignore flag, debounce requests, encodeURIComponent the query, clear options when text < 3 (stale list stays today), check res.ok and handle errors, implement the ARIA combobox pattern: role="combobox" on input with aria-expanded, aria-controls, aria-autocomplete="list", aria-activedescendant pointing to the active option id, role="listbox" and role="option" with aria-selected, clamp or wrap active index within bounds, handle Enter to select (preventDefault form submit) and Escape to close, use onMouseDown/pointer selection so blur does not close first, add a polite live region announcing result count, replace placeholder with a visible label, close the list after selection'
},
{
  level: 'Hard',
  titleVi: 'CSS thẻ sản phẩm responsive',
  titleEn: 'Responsive Status Card Styles',
  lang: 'CSS',
  topic: 'Modern CSS',
  requirements: 'Product cards switch to a horizontal layout when their own slot is at least 480px wide, regardless of viewport width. A card that contains a sale badge gets a highlighted border. Order status must be distinguishable without relying on color alone, and text must meet WCAG AA contrast. Animations must respect the reduced motion preference, and keyboard focus must stay visible. The layout must mirror correctly for right-to-left languages.',
  requirementsVi: 'Thẻ sản phẩm chuyển sang bố cục ngang khi vị trí chứa nó rộng ít nhất 480px, bất kể chiều rộng viewport. Thẻ có chứa sale badge sẽ có viền nổi bật. Trạng thái đơn hàng phải phân biệt được mà không chỉ dựa vào màu sắc, và chữ phải đạt độ tương phản WCAG AA. Animation phải tôn trọng tuỳ chọn reduced motion, và focus bàn phím phải luôn nhìn thấy được. Bố cục phải được lật đúng cho các ngôn ngữ right-to-left.',
  code: `/* Example markup (each grid cell holds one card):
<div class=card-grid>
  <article class=card>
    <span class=badge-sale>Sale</span>
    <a href=/products/42>Travel bag</a>
    <span class="status status--shipped">Shipped</span>
  </article>
</div>
*/
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.card {
  display: flex;
  flex-direction: column;
  padding-left: 24px;
  border-left: 4px solid transparent;
  text-align: left;
  animation: card-in 600ms ease-out;
}

@container (min-width: 480px) {
  .card { flex-direction: row; }
}

.card:has(.badge-sale) { border-color: #e11d48; }

.status::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.status--shipped::before { background: #22c55e; }
.status--delayed::before { background: #ef4444; }
.status { color: #9ca3af; font-size: 12px; }

.card a:focus { outline: none; }

@keyframes card-in {
  from { opacity: 0; transform: translateY(24px); }
}`,
  criteria: 'Container query never matches because no ancestor declares container-type: inline-size, a card cannot query itself so add a wrapper per grid cell (.card-grid > li { container-type: inline-size }) rather than the grid (which would measure the grid width), status uses a colored dot only so render a text label or distinct icon/shape, #9ca3af on white is about 2.5:1 and fails AA (4.5:1 for 12px text), outline: none removes the focus indicator so use :focus-visible with a visible outline, wrap animation in @media (prefers-reduced-motion: no-preference) or disable it under reduce, replace padding-left/border-left/text-align: left with logical properties (padding-inline-start, border-inline-start, text-align: start), note :has() and container queries are modern Baseline features needing a graceful fallback for older browsers, prioritize focus and contrast failures over layout polish'
},
{
  level: 'Hard',
  titleVi: 'Lọc bảng giao dịch và INP',
  titleEn: 'Transaction Table Filter INP',
  lang: 'React',
  topic: 'INP',
  requirements: 'The transactions table holds up to 50,000 rows loaded on the client and can receive new rows from its parent. Typing in the search box must update the input immediately, keeping Interaction to Next Paint under 200ms on a mid-range phone. Results update to match the latest query, newest first, and the row count reflects the filtered results. Long memo text must be fully visible without overlapping neighboring rows.',
  requirementsVi: 'Bảng giao dịch chứa tối đa 50,000 dòng tải sẵn ở client và có thể nhận dòng mới từ component cha. Gõ vào ô tìm kiếm phải cập nhật input ngay lập tức, giữ Interaction to Next Paint dưới 200ms trên điện thoại tầm trung. Kết quả cập nhật theo query mới nhất, mới nhất xếp trước, và số dòng phản ánh kết quả đã lọc. Memo dài phải hiển thị đầy đủ mà không đè lên các dòng bên cạnh.',
  code: `import type * as React from 'react'
type Txn = { id: string; date: string; memo: string; amount: number }

import { useLayoutEffect, useRef, useState } from 'react'

export function TransactionTable({ rows }: { rows: Txn[] }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(rows)
  const tableRef = useRef<HTMLTableSectionElement>(null)

  function onSearch(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value
    setQuery(q)
    const filtered = rows
      .map(r => ({ ...r, haystack: JSON.stringify(r).toLowerCase() }))
      .filter(r => r.haystack.includes(q.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date))
    setResults(filtered)
  }

  useLayoutEffect(() => {
    const trs = tableRef.current!.querySelectorAll('tr')
    trs.forEach(tr => {
      const memo = tr.querySelector('.memo') as HTMLElement
      tr.style.height = memo.scrollHeight + 'px'
    })
  }, [results])

  return (
    <>
      <input value={query} onChange={onSearch} aria-label="Search transactions" />
      <p>{results.length} results</p>
      <table>
        <tbody ref={tableRef}>
          {results.map(r => (
            <tr key={r.id}><td>{r.date}</td><td className="memo">{r.memo}</td><td>{r.amount}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  )
}`,
  criteria: 'Keystroke handler does a long task (JSON.stringify + map + sort of 50k rows) blocking the next paint, precompute a lowercase search index and sorted order once with useMemo keyed on rows, keep the input update urgent and defer filtering with useDeferredValue/startTransition (or yield to the main thread), consider a Web Worker for heavier search, results copied into state from props goes stale when rows change so derive it during render, layout thrashing in useLayoutEffect interleaves scrollHeight reads with style writes forcing synchronous reflow per row and blocks paint, remove it in favour of CSS (height auto, white-space normal) or batch all reads then writes, rendering up to 50k <tr> nodes needs virtualization or content-visibility: auto, add aria-live polite to the result count, mention INP thresholds (<=200ms good, >500ms poor) and verifying with the Performance panel'
},
{
  level: 'Hard',
  titleVi: 'Route phân tích doanh số',
  titleEn: 'Sales Analytics Route',
  lang: 'React',
  topic: 'Web Performance',
  requirements: 'The dashboard route must keep its initial JavaScript small so the first interaction is fast on slow networks. The rarely used export dialog and its charting code should only download when a user opens it. The sticky header shrinks once the user scrolls past 80px, smoothly and without shifting the content below it. Relative dates are shown in the user\'s locale.',
  requirementsVi: 'Route dashboard phải giữ JavaScript ban đầu nhỏ để tương tác đầu tiên nhanh trên mạng chậm. Dialog export ít dùng và code biểu đồ của nó chỉ được tải khi người dùng mở. Header sticky thu nhỏ khi người dùng cuộn quá 80px, mượt mà và không làm xô lệch nội dung bên dưới. Ngày tương đối được hiển thị theo locale của người dùng.',
  code: `type Item = { id: string; title: string; team: string; updatedAt: string }

import { useEffect, useState } from 'react'
import _ from 'lodash'
import moment from 'moment'
import 'moment/min/locales'
import Chart from 'chart.js/auto'
import { ExportDialog } from './ExportDialog'

export function Dashboard({ items }: { items: Item[] }) {
  const [compact, setCompact] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    function onScroll() {
      const header = document.querySelector('.app-header') as HTMLElement
      header.style.height = window.scrollY > 80 ? '48px' : '96px'
      setCompact(header.offsetHeight < 96)
    }
    window.addEventListener('scroll', onScroll)
  }, [])

  const groups = _.groupBy(items, 'team')

  return (
    <main className={compact ? 'compact' : ''}>
      {Object.entries(groups).map(([team, list]) => (
        <section key={team}>
          <h2>{team}</h2>
          {list.map(i => <p key={i.id}>{i.title} · {moment(i.updatedAt).fromNow()}</p>)}
        </section>
      ))}
      <button onClick={() => setExporting(true)}>Export</button>
      {exporting && <ExportDialog items={items} onClose={() => setExporting(false)} />}
    </main>
  )
}`,
  criteria: 'Default lodash import pulls the whole library (use lodash-es per-method or Object.groupBy), moment plus all locales is large and mutable so use Intl.RelativeTimeFormat or date-fns, chart.js/auto is imported but unused in this route and ExportDialog is static so lazy-load it with React.lazy + Suspense or dynamic import() on click (optionally prefetch on hover), scroll listener is never removed (leak) and not passive, writing style.height then reading offsetHeight forces synchronous layout on every scroll event, setCompact fires on every event, use an IntersectionObserver on an 80px sentinel or rAF-throttled read with state only on change, animate transform: scaleY or a fixed-height wrapper instead of height to avoid layout shift and keep animations on the compositor, verify with bundle analyzer and measure INP/CLS'
},
{
  level: 'Hard',
  titleVi: 'postMessage với iframe thanh toán',
  titleEn: 'Payment Iframe postMessage',
  lang: 'React',
  topic: 'Frontend Security',
  requirements: 'The checkout page embeds a payment iframe served from https://pay.example.com. The parent page only accepts payment result messages from that iframe and only sends the payment session to that origin. A successful payment message must be confirmed with the backend before showing the receipt page. Long-lived credentials must not be readable by third-party scripts running on the page.',
  requirementsVi: 'Trang checkout nhúng một iframe thanh toán được phục vụ từ https://pay.example.com. Trang cha chỉ chấp nhận message kết quả thanh toán từ iframe đó và chỉ gửi payment session đến origin đó. Message thanh toán thành công phải được xác nhận với backend trước khi hiển thị trang biên lai. Credential dài hạn không được để các script bên thứ ba chạy trên trang đọc được.',
  code: `import { useEffect, useRef } from 'react'

export function PaymentFrame({ orderId, onPaid }: { orderId: string; onPaid: (receiptUrl: string) => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      if (msg.type === 'payment:success') {
        onPaid(msg.receiptUrl)
        window.location.href = msg.receiptUrl
      }
      if (msg.type === 'payment:ready') {
        frameRef.current?.contentWindow?.postMessage(
          { type: 'session', token: localStorage.getItem('sessionToken'), orderId },
          '*'
        )
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [orderId, onPaid])

  return <iframe ref={frameRef} src={'https://pay.example.com/embed?order=' + orderId} title="Payment" />
}`,
  criteria: 'No event.origin check (and event.source === iframe contentWindow) so any window or other frame can forge payment:success, targetOrigin "*" can leak the token to whatever page the iframe navigated to so pass "https://pay.example.com", navigating to msg.receiptUrl allows open redirect and javascript: XSS so build the receipt route from orderId, client-side success must be verified server-side (webhook/order status) before showing receipt, long-lived session token in localStorage is readable by any XSS or third-party script so use httpOnly cookie and send only a short-lived, order-scoped payment intent token from the backend, JSON.parse throws on unrelated messages (wrap in try/catch and validate shape), encode orderId in the URL, consider iframe sandbox/allow="payment" and CSP frame-src, onPaid in deps re-subscribes each render'
},
{
  level: 'Hard',
  titleVi: 'Widget chat trang hỗ trợ',
  titleEn: 'Support Page Chat Widget',
  lang: 'TypeScript · Express',
  topic: 'Frontend Security',
  requirements: 'The support page loads a third-party chat widget from https://widgets.chatvendor.com and must enforce a strict Content Security Policy that blocks injected scripts. Only scripts carrying the per-request nonce, or scripts loaded by those trusted scripts, may execute, and string-to-code evaluation is not allowed. Support staff edit the greeting template in a CMS, and neither the template nor user names may ever execute code. The page must not be embeddable in frames on other origins. Policy changes must be rolled out without breaking the page for production users.',
  requirementsVi: 'Trang hỗ trợ tải một widget chat bên thứ ba từ https://widgets.chatvendor.com và phải áp dụng Content Security Policy nghiêm ngặt để chặn script bị chèn vào. Chỉ các script mang nonce theo từng request, hoặc script được các script tin cậy đó tải, mới được thực thi, và không được phép biến chuỗi thành code để chạy. Nhân viên hỗ trợ chỉnh sửa template lời chào trong CMS, và cả template lẫn tên người dùng không bao giờ được thực thi code. Trang không được nhúng vào frame trên origin khác. Việc thay đổi policy phải được triển khai mà không làm hỏng trang đối với người dùng production.',
  code: `// Auth middleware sets req.user.id before /support runs.
declare function loadSupportConfig(userId: string): Promise<{ userName: string; greetingTpl: string }>

import express from 'express'
import crypto from 'node:crypto'

const app = express()

app.use((req, res, next) => {
  res.locals.nonce = crypto.randomBytes(16).toString('base64')
  res.setHeader(
    'Content-Security-Policy',
    "script-src 'self' 'nonce-" + res.locals.nonce + "' 'unsafe-inline' 'unsafe-eval' https://widgets.chatvendor.com"
  )
  next()
})

app.get('/support', async (req, res) => {
  const cfg = await loadSupportConfig(req.user.id)
  res.send(\`<!doctype html>
<html lang="en"><head>
  <title>Support</title>
  <script nonce="\${res.locals.nonce}">window.__CFG__ = \${JSON.stringify(cfg)}</script>
  <script src="/support.js"></script>
  <script src="https://widgets.chatvendor.com/v2/loader.js"></script>
</head><body>
  <button onclick="openChat()">Chat with us</button>
  <div id="greeting"></div>
</body></html>\`)
})

// public/support.js
function renderGreeting(cfg: { userName: string; greetingTpl: string }) {
  const greet = new Function('user', 'return \`' + cfg.greetingTpl + '\`')
  document.getElementById('greeting')!.innerHTML = greet({ name: cfg.userName })
}
renderGreeting((window as any).__CFG__)`,
  criteria: 'Adding unsafe-inline and unsafe-eval as a fix defeats the CSP (unsafe-inline is ignored when a nonce is present in CSP2+ browsers so it only weakens older ones, and unsafe-eval re-enables new Function), inline onclick handler is blocked by a nonce policy so attach the listener in a nonced/external script, new Function over a CMS template is code injection, replace with a safe placeholder interpolation (string replace of {name}) and drop unsafe-eval, innerHTML with user name and template is a DOM XSS sink so use textContent or sanitize (DOMPurify) behind a Trusted Types policy with require-trusted-types-for \'script\', JSON.stringify(cfg) inside an inline <script> allows </script> breakout so escape < (\\u003c) or pass data via a JSON script tag/data attribute, external scripts lack the nonce so add nonce or use \'strict-dynamic\' so the vendor loader can load its children instead of host allowlists, add object-src \'none\' and base-uri \'none\', add frame-ancestors \'self\' (plus X-Frame-Options for old browsers) against clickjacking, roll out with Content-Security-Policy-Report-Only and report-to/report-uri, fix violations, then enforce, note nonce must be unpredictable per response and pages must not be cached with a shared nonce'
},
{
  level: 'Hard',
  titleVi: 'Test API hồ sơ',
  titleEn: 'Profile API Tests',
  lang: 'React · Testing',
  topic: 'MSW',
  requirements: 'Each test must start from the default API handlers and an empty query cache, regardless of test order. Any request without a matching handler should fail the test loudly. The error test verifies that a server failure shows an alert with a retry button and must finish quickly. Interactions must be simulated the way a real user performs them, including saving the edited profile.',
  requirementsVi: 'Mỗi test phải bắt đầu từ các API handler mặc định và query cache rỗng, bất kể thứ tự chạy test. Mọi request không có handler phù hợp phải làm test fail rõ ràng. Test lỗi kiểm tra rằng lỗi server hiển thị alert kèm nút retry và phải hoàn tất nhanh. Tương tác phải được mô phỏng giống cách người dùng thật thực hiện, bao gồm cả việc lưu hồ sơ đã chỉnh sửa.',
  code: `import { test, beforeAll, afterAll, expect } from '@jest/globals'
import '@testing-library/jest-dom'

import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProfilePage } from './ProfilePage'

const server = setupServer(
  http.get('/api/profile', () => HttpResponse.json({ name: 'Ada' }))
)
const queryClient = new QueryClient()
const renderPage = () =>
  render(<QueryClientProvider client={queryClient}><ProfilePage /></QueryClientProvider>)

beforeAll(() => server.listen())
afterAll(() => server.close())

test('shows an error with retry', async () => {
  server.use(http.get('/api/profile', () => new HttpResponse(null, { status: 500 })))
  renderPage()
  expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
  expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
})

test('renders and edits the profile', async () => {
  renderPage()
  expect(await screen.findByText('Ada')).toBeInTheDocument()
  userEvent.type(screen.getByLabelText('Name'), ' Lovelace')
  userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('Saved')).toBeInTheDocument()
})`,
  criteria: 'Missing afterEach(() => server.resetHandlers()) so the 500 override leaks into the next test, module-level QueryClient shares cached data/errors between tests so create a fresh client per render (or queryClient.clear() in afterEach), default retry: 3 with exponential backoff makes the error test slow or time out so set retry: false in the test client, use server.listen({ onUnhandledRequest: "error" }), the Save mutation (PUT/PATCH /api/profile) has no handler so add one and assert the request body, userEvent calls are not awaited and should use const user = userEvent.setup(), findByText("Ada") then typing appends to existing value so clear first or assert the final value, mention test-order dependence and running tests in isolation to catch it'
},
{
  level: 'Hard',
  titleVi: 'Test E2E checkout chập chờn',
  titleEn: 'Flaky Checkout E2E Suite',
  lang: 'Playwright',
  topic: 'E2E Testing',
  requirements: 'Each test must be independent and runnable alone or in parallel in any order. Assertions must automatically wait and retry until the UI reaches the expected state. Locators should target what users perceive, such as roles, labels and accessible names, so the tests survive markup refactors. The suite must not depend on fixed sleeps or on data left behind by earlier runs.',
  requirementsVi: 'Mỗi test phải độc lập và chạy được riêng lẻ hoặc song song theo bất kỳ thứ tự nào. Assertion phải tự động chờ và thử lại cho đến khi UI đạt trạng thái mong đợi. Locator phải nhắm vào những gì người dùng nhận biết, như role, label và accessible name, để test vẫn đúng khi markup được refactor. Bộ test không được phụ thuộc vào thời gian chờ cố định hay dữ liệu còn sót lại từ các lần chạy trước.',
  code: `import { test, expect, Page } from '@playwright/test'

let page: Page
let orderId: string

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage()
  await page.goto('/login')
  await page.fill('#email', 'qa@example.com')
  await page.fill('#password', process.env.QA_PASSWORD!)
  await page.click('form > button.btn-primary')
})

test('adds an item to the cart', async () => {
  await page.goto('/products/espresso-machine')
  await page.click('.product-actions button:nth-child(2)')
  await page.waitForTimeout(2000)
  expect(await page.locator('.cart-count').textContent()).toBe('1')
})

test('places the order', async () => {
  await page.goto('/checkout')
  page.click('text=Place order')
  expect(await page.locator('.toast-success').isVisible()).toBe(true)
  orderId = (await page.locator('[data-order-id]').getAttribute('data-order-id'))!
})

test('shows the order in history', async () => {
  await page.goto('/orders')
  await expect(page.locator('.order-row').first()).toContainText(orderId)
})`,
  criteria: 'Shared page from beforeAll and module-level orderId make tests order-dependent and break under parallel/fullyParallel or when run alone, use the built-in page fixture per test, authenticate once via a setup project with storageState, seed cart/order through API requests or fixtures with unique data per test, page.click on checkout is not awaited (floating promise, race), isVisible() and textContent() snapshot once without retry so use await expect(locator).toBeVisible() / toHaveText("1"), remove waitForTimeout in favour of web-first assertions, replace CSS/nth-child selectors with getByRole("button", { name: "Add to cart" }), getByLabel("Email") and getByRole("alert"), shared real account accumulates cart items across runs, .first() order assumption in history should filter by hasText orderId, mention traces on retry for debugging'
},
{
  level: 'Hard',
  titleVi: 'Cập nhật lạc quan khi hoàn thành task',
  titleEn: 'Optimistic Task Toggle Cache',
  lang: 'TanStack Query',
  topic: 'Mutations',
  requirements: 'Toggling a task updates the checkbox instantly in every filtered list that contains it. If the server rejects the change, the UI rolls back and shows an error toast. A refetch that was already in flight must not overwrite the optimistic value. After the mutation settles, all task lists must match the server. Rapid toggles on different tasks must not undo each other.',
  requirementsVi: 'Bật tắt một task sẽ cập nhật checkbox ngay lập tức trong mọi danh sách lọc có chứa task đó. Nếu server từ chối thay đổi, UI sẽ rollback và hiển thị toast lỗi. Một lần refetch đang chạy dở không được ghi đè giá trị optimistic. Sau khi mutation hoàn tất, mọi danh sách task phải khớp với server. Bật tắt nhanh nhiều task khác nhau không được làm mất thay đổi của nhau.',
  code: `declare const toast: { error(message: string): void }

import { useMutation, useQueryClient } from '@tanstack/react-query'

type Task = { id: string; title: string; done: boolean }

export function useToggleTask(filter: 'all' | 'open' | 'done') {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (task: Task) =>
      fetch('/api/tasks/' + task.id, {
        method: 'PATCH',
        body: JSON.stringify({ done: !task.done }),
      }),
    onMutate: async task => {
      const previous = queryClient.getQueryData<Task[]>(['tasks', filter])
      queryClient.setQueryData<Task[]>(['tasks', filter], old => {
        const t = old!.find(x => x.id === task.id)!
        t.done = !t.done
        return old
      })
      return { previous }
    },
    onError: err => {
      toast.error('Could not update task')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', filter], exact: true })
    },
  })
}`,
  criteria: 'fetch does not reject on 4xx/5xx so onError never runs, check res.ok and throw, add Content-Type: application/json, call await queryClient.cancelQueries({ queryKey: ["tasks"] }) before writing so in-flight refetches cannot overwrite, setQueryData mutates the cached array in place and returns the same reference so observers may not re-render and previous is the same mutated object making rollback impossible, update immutably with map and handle old undefined, only the current filter key is updated so update all ["tasks"] lists via setQueriesData (and remove/add across open/done filters or just invalidate them), onError must restore the snapshot from context, invalidate in onSettled with the ["tasks"] prefix not exact, concurrent toggles: whole-list snapshot rollback can undo another task so roll back per item and skip invalidation while other toggle mutations are running (isMutating with a mutationKey), note double-submit protection per task'
},
{
  level: 'Hard',
  titleVi: 'Slice thông báo và thunk',
  titleEn: 'Inbox Slice and Thunk',
  lang: 'Redux Toolkit',
  topic: 'State Management',
  requirements: 'Switching between inbox tabs loads that tab\'s notifications, and only the response for the currently selected tab may be stored. Marking a notification as read updates it immediately. State must stay serializable so it works with Redux DevTools and persistence. Components reading the unread list must only re-render when unread notifications change. A failed load must leave the app in a recoverable error state.',
  requirementsVi: 'Chuyển giữa các tab inbox sẽ tải thông báo của tab đó, và chỉ response của tab đang được chọn mới được lưu. Đánh dấu một thông báo là đã đọc sẽ cập nhật ngay lập tức. State phải luôn serializable để hoạt động với Redux DevTools và persistence. Component đọc danh sách chưa đọc chỉ được re-render khi các thông báo chưa đọc thay đổi. Tải thất bại phải để app ở trạng thái lỗi có thể khôi phục.',
  code: `type RootState = { inbox: State }

import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'

type Note = { id: string; text: string; read: boolean; receivedAt: Date }
type State = { tab: string; items: Note[]; status: 'idle' | 'loading' | 'failed'; seen: Set<string> }

export const fetchTab = createAsyncThunk('inbox/fetchTab', async (tab: string) => {
  const res = await fetch('/api/notifications?tab=' + tab)
  const data = await res.json()
  return data.map((n: any) => ({ ...n, receivedAt: new Date(n.receivedAt) }))
})

const inbox = createSlice({
  name: 'inbox',
  initialState: { tab: 'all', items: [], status: 'idle', seen: new Set() } as State,
  reducers: {
    selectTab(state, action: PayloadAction<string>) {
      state.tab = action.payload
    },
    markRead(state, action: PayloadAction<string>) {
      const items = state.items.map(n => (n.id === action.payload ? { ...n, read: true } : n))
      state.seen.add(action.payload)
      return { ...state, items }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTab.pending, state => { state.status = 'loading' })
      .addCase(fetchTab.fulfilled, (state, action) => {
        state.status = 'idle'
        state.items = action.payload
      })
  },
})

export const selectUnread = (s: RootState) => s.inbox.items.filter(n => !n.read)
export const { selectTab, markRead } = inbox.actions
export default inbox.reducer`,
  criteria: 'Race: fulfilled stores whichever tab response resolves last, compare action.meta.arg with state.tab or track action.meta.requestId and abort the previous thunk promise (thunk.abort / signal passed to fetch), Date objects and Set are non-serializable (DevTools/persist warnings, Set needs enableMapSet) so store ISO strings and an array or Record of ids, markRead both mutates the draft (seen.add) and returns a new object which makes Immer throw, choose one style, selectUnread returns a new array every call so useSelector re-renders on every action, memoize with createSelector, no rejected case and res.ok unchecked so status stays loading forever, encode tab with encodeURIComponent, type data instead of any, optionally markRead should be persisted to the server'
},
{
  level: 'Hard',
  titleVi: 'Cache Service Worker offline',
  titleEn: 'Offline Service Worker Cache',
  lang: 'JavaScript',
  topic: 'Service Worker',
  requirements: 'The app shell works offline, and users get a newly deployed version on their next visit. Hashed static assets can be served cache-first, while HTML navigations must prefer the network and fall back to the cached shell when offline. Old caches are deleted when a new version activates. API responses containing user data must never be stored in the cache. An open tab should be offered a reload prompt rather than having its assets swapped silently.',
  requirementsVi: 'App shell hoạt động offline, và người dùng nhận được phiên bản mới deploy ở lần truy cập tiếp theo. Static asset có hash có thể phục vụ cache-first, còn các navigation HTML phải ưu tiên network và fallback về shell đã cache khi offline. Cache cũ bị xoá khi phiên bản mới activate. Response API chứa dữ liệu người dùng không bao giờ được lưu vào cache. Tab đang mở nên được đề nghị reload thay vì bị thay asset một cách âm thầm.',
  code: `const CACHE = 'app-cache'
const SHELL = ['/', '/index.html', '/app.js', '/app.css']

self.addEventListener('install', event => {
  self.skipWaiting()
  caches.open(CACHE).then(cache => cache.addAll(SHELL))
})

self.addEventListener('activate', event => {
  self.clients.claim()
})

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached
      return fetch(event.request).then(response => {
        caches.open(CACHE).then(cache => cache.put(event.request, response))
        return response.clone()
      })
    })
  )
})`,
  criteria: 'Cache-first for "/" and index.html means users never get new deployments, use network-first for request.mode === "navigate" with cached shell fallback, install does not use event.waitUntil so the worker can activate before the shell is cached, unversioned cache name and no cleanup in activate so use a versioned name and delete old caches inside event.waitUntil(caches.keys()...), unconditional skipWaiting + clients.claim swaps assets under open tabs mid-session so post a message on "waiting" and let the page call skipWaiting after the user accepts, then reload on controllerchange, everything is cached including /api user data, POST requests (cache.put throws) and opaque/error responses so filter by method GET, same origin, path, and response.ok, response body is consumed by cache.put before clone so clone first and put the clone, non-hashed /app.js in cache-first goes stale, sw.js itself must be served with no-cache, mention privacy on shared devices/logout clearing caches'
},
{
  level: 'Hard',
  titleVi: 'Feed cuộn vô hạn với IntersectionObserver',
  titleEn: 'Infinite Activity Feed',
  lang: 'React',
  topic: 'Browser APIs',
  requirements: 'The activity feed loads the next page when the user scrolls near the bottom, and each page is requested exactly once. Loading stops when the server reports there are no more pages. New activity is polled every 30 seconds only while the tab is visible, without duplicating items. Switching to a different feed starts from a clean list. Observers and timers must be cleaned up when the component unmounts or the feed changes.',
  requirementsVi: 'Activity feed tải trang tiếp theo khi người dùng cuộn gần cuối, và mỗi trang chỉ được request đúng một lần. Việc tải dừng lại khi server báo không còn trang nào. Hoạt động mới được polling mỗi 30 giây chỉ khi tab đang hiển thị, không bị trùng item. Chuyển sang feed khác sẽ bắt đầu từ danh sách trống. Observer và timer phải được dọn dẹp khi component unmount hoặc feed thay đổi.',
  code: `type Activity = { id: string; summary: string }
declare function fetchFeed(feedId: string, cursor: string | null): Promise<{ items: Activity[]; nextCursor: string | null }>

import { useEffect, useRef, useState } from 'react'

export function ActivityFeed({ feedId }: { feedId: string }) {
  const [items, setItems] = useState<Activity[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)

  async function loadMore() {
    setLoading(true)
    const page = await fetchFeed(feedId, cursor)
    setItems(prev => [...prev, ...page.items])
    setCursor(page.nextCursor)
    setLoading(false)
  }

  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !loading) loadMore()
    })
    io.observe(sentinel.current!)
  }, [cursor])

  useEffect(() => {
    const id = setInterval(async () => {
      const fresh = await fetchFeed(feedId, null)
      setItems(prev => [...fresh.items, ...prev])
    }, 30000)
    return () => clearInterval(id)
  }, [])

  return (
    <ul>
      {items.map(a => <li key={a.id}>{a.summary}</li>)}
      <div ref={sentinel} aria-hidden="true" />
    </ul>
  )
}`,
  criteria: 'IntersectionObserver is never disconnected so each cursor change adds another observer and pages load multiple times (and leaks after unmount), return () => io.disconnect(), loading read from a stale closure and async setState cannot guard concurrent calls so use an in-flight ref, nextCursor null is indistinguishable from the first page so the last page reloads page one forever, track hasMore and stop observing, feedId change does not reset items/cursor and the interval captures the initial feedId, polling ignores visibility so pause on document.visibilityState hidden via visibilitychange (refresh on return), prepending fresh items duplicates existing ids and keys so dedupe by id, handle fetch errors with try/finally so loading is not stuck, abort stale requests on feed change, add rootMargin to prefetch before the end, <div> inside <ul> is invalid markup so use an <li> sentinel, consider useInfiniteQuery as an alternative'
},
]
