module.exports = [
['Tính phí giao hàng','JavaScript','Checkout','Orders from $50 ship free. Smaller orders cost $5. Reject negative or invalid subtotals.',`function shipping(subtotal) {
  if (subtotal > 50) return 0
  return 5
}`,'Boundary, type and finite checks'],
['Nút lưu hồ sơ','React','Forms','Save exactly once on click or Enter. Never navigate away. Announce saving state and prevent concurrent saves.',`// save({ name }) returns a Promise that settles when the profile request completes.

function Profile({ save }) {
  return <form onSubmit={save}>
    <input name="name" />
    <button onClick={save}>Save</button>
  </form>
}`,'Separate findings: duplicate calls from button onClick plus form onSubmit for one action (naming handleSubmit alone does not show removal of the extra call), default navigation, concurrent submissions while pending, and accessible saving feedback. Credit pending/disabled for concurrency independently of duplicate handlers. Completion alerts alone do not announce pending state.'],
['Sắp xếp sản phẩm','JavaScript','References','Return the three cheapest products after a 10% sale. Preserve the original order and prices in the source catalog.',`// products: Array<{ id: string, price: number }>

function deals(products) {
  const sorted = products.sort((a,b) => a.price - b.price)
  const picks = sorted.slice(0,3)
  picks.forEach(p => p.price *= .9)
  return picks
}`,'Copy array before sort and objects before updating'],
['Danh sách khách mời','React','State','Guests can be removed by ID. Keep typed notes attached to the right guest. Never mutate initial data.',`import { useState } from 'react'
// initial: Array<{ id: string, name: string }>

function Guests({ initial }) {
  const [list, setList] = useState(initial)
  function remove(i) {
    list.splice(i, 1)
    setList(list)
  }
  return list.map((g,i) => <div key={i}>
    {g.name}<input />
    <button onClick={() => remove(i)}>Remove</button>
  </div>)
}`,'Stable key, immutable functional filter and accessible note'],
['Gửi lời mời','JavaScript','Promises','Send all invitations concurrently. Return a status for each recipient in input order even if some requests fail.',`// POST /invites accepts { email } and returns { inviteId: string }.
// invite(emails) should return one result per input in order:
// { email, status: 'fulfilled', value } or { email, status: 'rejected', reason }.
async function sendInvite(email) {
  const res = await fetch('/invites', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })
  if (!res.ok) throw new Error('Invite failed: ' + res.status)
  return res.json()
}

async function invite(emails) {
  const results = []
  emails.forEach(async email => {
    const result = await sendInvite(email)
    results.push(result)
  })
  return results
}`,'Await mapped promises, allSettled, correlate addresses'],
['Đồng hồ đếm ngược','React','Lifecycle','Start at initial seconds. Count down once per second to zero. Reset when initial changes and clean up on unmount.',`import { useState, useEffect } from 'react'

function Timer({ initial }) {
  const [left,setLeft] = useState(initial)
  useEffect(() => {
    setInterval(() => setLeft(left - 1), 1000)
  }, [left])
  return <span>{left}</span>
}`,'Cleanup, functional updates, reset, stop'],
['Giỏ hàng đa biến thể','React','State','Merge only matching SKU and size. Increment by one on each click, up to stock. Support multiple rapid additions.',`import { useState } from 'react'

// item example: { sku: 'tee', size: 'M', stock: 3 }
function Cart({ item }) {
  const [cart, setCart] = useState([])

  function add(item) {
    const line = cart.find(x => x.sku === item.sku)
    if (line) line.qty++
    else cart.push({ ...item, qty: 1 })
    setCart(cart)
  }

  return <>
    <button onClick={() => add(item)}>Add {item.sku} ({item.size})</button>
    <ul>{cart.map(line => (
      <li key={JSON.stringify([line.sku, line.size])}>
        {line.sku} ({line.size}) × {line.qty}
      </li>
    ))}</ul>
  </>
}`,'Composite key, immutable functional state, stock including zero'],
['Phản hồi API','TypeScript','HTTP','Load a public profile. Distinguish missing, malformed and unavailable responses. A valid profile has a string name and numeric ID.',`type Profile = { name: string; id: number }
async function profile(id: number): Promise<Profile> {
  try {
    const res = await fetch('/profiles/' + id)
    return await res.json() as Profile
  } catch {
    return {} as Profile
  }
}`,'Discriminated results, status handling and runtime validation'],
['React Form & Derived State','React','TypeScript','Customers can order a positive integer quantity up to available stock. Discounts must be between 0% and 30%. Totals must follow the current product, quantity and discount without reloading. Prevent duplicate orders and handle HTTP and network failures gracefully. Prices and discounts require server authorization. Support keyboard and screen readers.',`import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

function OrderForm({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [total, setTotal] = useState(product.price);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTotal(product.price * quantity * (1 - discount / 100));
  }, [quantity, discount]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, quantity, discount, total }),
    });
    setIsSubmitting(false);
    alert("Order created successfully!");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{product.name}</h2>
      <p>Price: \${product.price}</p>
      <p>Available stock: {product.stock}</p>
      <label>Quantity</label>
      <input type="number" value={quantity}
        onChange={e => setQuantity(Number(e.target.value))} />
      <label>Discount (%)</label>
      <input type="number" value={discount}
        onChange={e => setDiscount(Number(e.target.value))} />
      <h3>Total: \${total.toFixed(2)}</h3>
      <button disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Place Order"}
      </button>
    </form>
  );
}`,'Derived state, switching products, invalid inputs, preventDefault, HTTP 400/500, finally, duplicate guard, server pricing, label association'],
['Tìm kiếm phân trang','React','Race conditions','Show only results for the latest query and page. Reset to page one on query change. Preserve loading and error accuracy during rapid changes.',`import { useState, useEffect } from 'react'
// GET /search?q=...&page=1 returns an array of { id, title }.

function useResults(query) {
  const [page,setPage] = useState(1)
  const [data,setData] = useState([])
  useEffect(() => {
    fetch('/search?q='+query+'&page='+page)
      .then(r => r.json()).then(setData)
  }, [page])
  return {data,setPage}
}`,'Query dependencies, encode, cancellation, stale finally, page reset'],
['Context thông báo','React','Performance','Theme-only consumers must not re-render on unread count changes. Allow rapid notifications without dropping increments. Keep the public hooks easy to use.',`import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)
function useTheme() {
  const { theme, setTheme } = useContext(AppContext)
  return { theme, setTheme }
}
function useNotifications() {
  const { count, notify } = useContext(AppContext)
  return { count, notify }
}

function Provider({ children }) {
  const [theme,setTheme] = useState('light')
  const [count,setCount] = useState(0)
  return <AppContext.Provider value={{
    theme, setTheme, count, notify: () => setCount(count+1)
  }}>{children}</AppContext.Provider>
}`,'Split contexts, stable values and callbacks, functional updates'],
['Ảnh đại diện','JavaScript','File upload','Preview PNG or JPEG files up to 2 MiB. Release old previews. Show failures and explain which checks the server must repeat.',`// file: File, img: HTMLImageElement. POST /avatar accepts the raw file.

async function upload(file, img) {
  if (!file.name.endsWith('jpg')) return
  img.src = URL.createObjectURL(file)
  await fetch('/avatar', { method:'POST', body:file })
  alert('Saved')
}`,'Type and size, revoke, response checks, server decode and authorization'],
['Hook lưu tùy chọn','React','Custom hooks','Persist JSON preferences per key. Handle SSR, corrupt values, quota errors and key changes without overwriting existing preferences.',`import { useState, useEffect } from 'react'

function usePreference(key, fallback) {
  const [value,setValue] = useState(
    JSON.parse(localStorage.getItem(key)) || fallback
  )
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [value])
  return [value,setValue]
}`,'Hydration safety, preserve false, keyed reads, guarded writes'],
['Cập nhật yêu thích','React','Optimistic UI','Reflect likes immediately. Rapid toggles must converge to the last choice on both client and server. Roll back failed updates with visible feedback.',`import { useState } from 'react'
// POST /like toggles the current post. PUT /like accepts JSON { liked: boolean }.

function LikeButton({ initialLiked }) {
  const [liked, setLiked] = useState(initialLiked)

  async function toggle() {
    setLiked(!liked)
    try {
      await fetch('/like', {method:'POST'})
    } catch {
      setLiked(!liked)
    }
  }

  return <button aria-pressed={liked} onClick={toggle}>Like</button>
}`,'Explicit desired state, serialize/coalesce requests, last confirmed state'],
['Bộ nhớ đệm báo cáo','TypeScript','Caching','Deduplicate in-flight reads per tenant and report. Expire successful reads after 60 seconds. Never cache failures or expose another tenant’s data.',`const cache = new Map()
async function report(tenant: string, id: string) {
  if (!cache.has(id)) {
    cache.set(id, fetch('/reports/'+tenant+'/'+id).then(r=>r.json()))
  }
  return cache.get(id)
}`,'Scoped keys, expiry after resolve, failure eviction, server access controls'],
['Bảng giá trực tuyến','React','Subscriptions','Subscribe to the current symbol only. Keep the latest 100 ticks in order without losses in bursts. Changing symbols must clear old ticks.',`import { useState, useEffect } from 'react'
// The market client emits { price, timestamp } for each symbol.
// off(symbol, listener) removes the registered callback by reference.
import { feed } from './marketClient'

function useTicks(symbol) {
  const [ticks,setTicks] = useState([])
  useEffect(() => {
    feed.on(symbol, t => setTicks([...ticks,t]))
    return () => feed.off(symbol, t => setTicks([...ticks,t]))
  }, [])
  return ticks
}`,'Same handler reference, cleanup, stale events, bounded state'],
['Hàng đợi tải tệp','JavaScript','Concurrency','Run at most three uploads at once. Preserve result order including failures. Abort active uploads and skip queued work when cancelled.',`async function upload(file, signal) {
  const res = await fetch('/files', { method: 'POST', body: file, signal })
  if (!res.ok) throw new Error('Upload failed: ' + res.status)
  return res.json() // { id, url }
}

async function batch(files, signal) {
  const pending = files.map(file => upload(file))
  if (signal.aborted) return []
  return Promise.all(pending.slice(0,3))
}`,'Lazy workers, indexed results, signal propagation and settlement'],
['Tự động lưu bản nháp','React','Concurrency','Debounce edits by 500ms. Never overwrite newer drafts with older writes. Switching documents must isolate pending saves. Surface conflicts and allow retry.',`import { useEffect } from 'react'
// GET and PUT /docs/:id return an ETag. PUT accepts If-Match and returns 412 on conflict.

function useSave(id, text) {
  useEffect(() => {
    setTimeout(() => fetch('/docs/'+id, {
      method:'PUT', body:text
    }), 500)
  }, [text])
}`,'Cleanup, id deps, per-doc versioning, HTTP conflicts, retry'],
['Thanh toán an toàn','TypeScript','Idempotency','Retry transient checkout failures at most twice. A timed-out payment must never be charged twice. Separate a new checkout from a retry. Show uncertain status to the customer.',`type Cart = { items: { sku: string; qty: number }[] }
type Receipt = { paymentId: string; amountCents: number }
// POST /pay accepts an Idempotency-Key header and replays the receipt for the same key.

async function pay(cart: Cart): Promise<Receipt> {
  try {
    const res = await fetch('/pay', {
      method:'POST', body:JSON.stringify(cart)
    })
    if (!res.ok) throw Error()
    return await res.json()
  } catch {
    return pay(cart)
  }
}`,'Stable key per intent, server contract, bounded backoff, reconcile ambiguous outcomes'],
['Đồng bộ kho hàng','React','Realtime','Merge initial snapshot and live deltas without gaps or duplicates. Snapshot has version and stock, events have version and delta. Recover after disconnect or version gaps. Isolate warehouse changes.',`import { useState, useEffect } from 'react'
// snapshot(warehouse) returns Promise<{ version, stock }>.
// stream(warehouse, onDelta, onDisconnect) returns an unsubscribe function.
// onDelta receives { version, delta }. Versions increase by one per warehouse event.
import { snapshot, stream } from './inventoryClient'

function useStock(warehouse) {
  const [stock,setStock] = useState(0)
  useEffect(() => {
    snapshot(warehouse).then(s => setStock(s.stock))
    stream(warehouse, e => setStock(stock + e.delta))
  }, [warehouse])
  return stock
}`,'Buffer while loading snapshot, monotonic versions, resync on gaps, cleanup and generation guards']
]

