module.exports = [
{
  level: "Medium",
  titleVi: "Hàm apiFetch gắn header xác thực",
  titleEn: "API Client Auth Header",
  lang: "TypeScript",
  topic: "Fetch wrapper",
  tags: ["TypeScript", "Auth", "Security"],
  requirements: "The apiFetch helper is used for our own API at https://api.shop.example and for other services. Access tokens must only be sent to our own API origin. Logs are shipped to a third-party log service and must never contain secrets. Requests made while signed out must go out without an Authorization header. Endpoints that return 204 No Content must not throw.",
  requirementsVi: "Helper apiFetch được dùng cho API của chúng ta tại https://api.shop.example và cho các service khác. Access token chỉ được gửi tới origin API của chúng ta. Log được đẩy sang một dịch vụ log bên thứ ba và không bao giờ được chứa secret. Request gửi khi chưa đăng nhập phải không có header Authorization. Endpoint trả về 204 No Content không được throw lỗi.",
  code: `// lib/apiClient.ts
import { getAccessToken } from './session'
import { logger } from './logger'

export async function apiFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  headers.set('Authorization', 'Bearer ' + getAccessToken())
  headers.set('Content-Type', 'application/json')

  logger.debug('request', { url, headers: Object.fromEntries(headers) })

  const res = await fetch(url, { ...init, headers })
  if (!res.ok) {
    logger.error('request failed', { url, status: res.status, headers: Object.fromEntries(headers) })
    throw new Error('Request failed: ' + res.status)
  }
  return res.json()
}

// lib/trackClick.ts
import * as api from './apiClient'

export function trackClick(target: string) {
  return api.apiFetch('https://collect.analytics-vendor.io/v1/events', {
    method: 'POST',
    body: JSON.stringify({ target, at: Date.now() }),
  })
}`,
  criteria: "Highest severity: Bearer token is attached to every URL so trackClick leaks the user's access token to the analytics vendor, fix by resolving new URL(url, base) and only adding Authorization when origin === 'https://api.shop.example' (exact origin allowlist, not startsWith/includes which allows api.shop.example.evil.com), or use a separate client for third parties. Second: headers are logged (debug and error) so tokens end up in the third-party log service, redact Authorization/Cookie or do not log headers at all, and rotate tokens already logged. Third: when signed out getAccessToken() returns null and the header becomes 'Bearer null', only set the header when a token exists. Minor: res.json() throws on 204/empty body, check status 204 or content-length/content-type before parsing; forcing Content-Type application/json breaks FormData bodies"
},
{
  level: "Medium",
  titleVi: "Huy hiệu trạng thái kết nối live",
  titleEn: "Live Connection Status Badge",
  lang: "React · TypeScript",
  topic: "WebSocket heartbeat",
  tags: ["React", "TypeScript", "Realtime"],
  requirements: "The badge shows online only while the live feed connection is actually working. If the server stops answering for more than 10 seconds, the badge must switch to offline even when the browser still reports network access. The server replies to every ping message with a pong message. The hook is used on many pages, and mounting or unmounting it must not leave timers or listeners behind. The component is also rendered during server-side rendering.",
  requirementsVi: "Badge chỉ hiển thị online khi kết nối live feed thực sự đang hoạt động. Nếu server ngừng phản hồi quá 10 giây, badge phải chuyển sang offline ngay cả khi trình duyệt vẫn báo có mạng. Server trả lời mỗi message ping bằng một message pong. Hook được dùng ở nhiều trang, và việc mount hoặc unmount không được để lại timer hay listener. Component cũng được render trong server-side rendering.",
  code: `import { useEffect, useState } from 'react'

type Status = 'online' | 'offline'

export function useLiveStatus(url: string) {
  const [status, setStatus] = useState<Status>(navigator.onLine ? 'online' : 'offline')

  useEffect(() => {
    const ws = new WebSocket(url)
    ws.onopen = () => setStatus('online')
    ws.onclose = () => setStatus('offline')

    setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, 25000)

    window.addEventListener('online', () => setStatus('online'))
    window.addEventListener('offline', () => setStatus('offline'))

    return () => ws.close()
  }, [url])

  return status
}

export function StatusBadge() {
  const status = useLiveStatus('wss://live.example.com/feed')
  return <span className={'badge badge-' + status}>{status}</span>
}`,
  criteria: "Most important: pings are sent but pongs are never checked, so a half-open connection (Wi-Fi switch, NAT timeout, server crash without FIN) stays OPEN and the badge shows online forever; track lastPong in onmessage, ping more often than the 10s budget and on timeout mark offline and ws.close()/reconnect. Second: setInterval and the window online/offline listeners are never cleaned up, so every mount or url change (and StrictMode) leaks timers and listeners, keep references and clear/remove them in the cleanup. Third: navigator.onLine and the online event only mean a network interface exists, not that the server is reachable, so the online event must not set online directly; use it to trigger a reconnect/ping and let the socket decide, offline event may force offline. Also navigator in the useState initializer crashes during SSR, start with a neutral or offline value and update after mount. Nice to have: role=status/aria-live for the badge, pause pinging when document is hidden"
},
{
  level: "Medium",
  titleVi: "Chuông thông báo dùng Server-Sent Events",
  titleEn: "Notification Bell Event Stream",
  lang: "React · TypeScript",
  topic: "Server-Sent Events",
  tags: ["React", "TypeScript", "Realtime", "Auth"],
  requirements: "The bell shows the signed-in user's notifications pushed from events.example.com, which authenticates users with the session cookie. Every new notification is added to the top of the list and the count increases. After a network drop the stream resumes without losing notifications sent during the gap. Switching accounts or leaving the page must stop the previous stream.",
  requirementsVi: "Chuông hiển thị các thông báo của người dùng đang đăng nhập được đẩy từ events.example.com, nơi xác thực người dùng bằng session cookie. Mỗi thông báo mới được thêm vào đầu danh sách và bộ đếm tăng lên. Sau khi mất mạng, stream tiếp tục mà không mất các thông báo được gửi trong khoảng gián đoạn. Đổi tài khoản hoặc rời trang phải dừng stream cũ.",
  code: `import { useEffect, useState } from 'react'

type Notice = { id: string; text: string }

export function NotificationBell({ userId }: { userId: string }) {
  const [notices, setNotices] = useState<Notice[]>([])

  useEffect(() => {
    const source = new EventSource('https://events.example.com/notifications?user=' + userId)

    source.onmessage = (e) => {
      const notice: Notice = JSON.parse(e.data)
      setNotices([notice, ...notices])
    }

    source.onerror = () => {
      source.close()
      setTimeout(() => {
        new EventSource('https://events.example.com/notifications?user=' + userId)
      }, 3000)
    }
  }, [userId])

  return (
    <div>
      <span>{notices.length}</span>
      <ul>{notices.map((n) => <li key={n.id}>{n.text}</li>)}</ul>
    </div>
  )
}`,
  criteria: "Security first: the stream is cross-origin and created without { withCredentials: true }, so the session cookie is not sent and auth fails; and the user query parameter must not be trusted, the server must derive the user from the session (otherwise anyone can read another user's notifications via ?user=). Correctness: setNotices([notice, ...notices]) uses the stale notices from the first render, so the list never grows beyond one item, use the functional updater and dedupe by id. Reconnect: closing on error and creating a bare new EventSource loses the handlers and the Last-Event-ID; EventSource already reconnects automatically and sends Last-Event-ID if the server emits id: fields (and retry:), so keep the original source and only handle fatal errors. Cleanup: no return () => source.close(), so streams and the reconnect timer leak on unmount and keep the old user's stream when userId changes; reset notices on account switch. Minor: guard JSON.parse, aria-live for the count"
},
{
  level: "Medium",
  titleVi: "Lưu token đăng nhập trên trình duyệt",
  titleEn: "Login Token Storage",
  lang: "Next.js · TypeScript",
  topic: "Token storage",
  tags: ["Next.js", "TypeScript", "Auth", "Security"],
  requirements: "Users sign in with email and password and stay signed in for 30 days. A third-party chat widget is loaded on every page. A stolen access token must be useless after a few minutes, and the long-lived credential must not be readable by any JavaScript on the page. A failed login must show an error instead of leaving the user in a half-signed-in state.",
  requirementsVi: "Người dùng đăng nhập bằng email và mật khẩu và giữ trạng thái đăng nhập trong 30 ngày. Một chat widget bên thứ ba được tải trên mọi trang. Access token bị đánh cắp phải trở nên vô dụng sau vài phút, và credential dài hạn không được để JavaScript nào trên trang đọc được. Đăng nhập thất bại phải hiển thị lỗi thay vì để người dùng ở trạng thái đăng nhập dở dang.",
  code: `import type * as React from 'react'

// lib/auth.ts
export async function login(email: string, password: string) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const { accessToken, refreshToken } = await res.json()
  localStorage.setItem('accessToken', accessToken)
  localStorage.setItem('refreshToken', refreshToken)
}

export function authHeaders() {
  return { Authorization: 'Bearer ' + localStorage.getItem('accessToken') }
}

// app/layout.tsx
import Script from 'next/script'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script src="https://cdn.chat-widget.io/loader.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}`,
  criteria: "Highest severity: both tokens, including the 30-day refresh token, sit in localStorage where the third-party widget (or any XSS or compromised CDN script) can read and exfiltrate them; the server should set the refresh token as an httpOnly, Secure, SameSite=Lax/Strict cookie scoped to the refresh path, return a short-lived (around 5 minutes) access token kept only in memory, and refresh it silently on load. Explain the trade-off: cookies bring CSRF back, so use SameSite plus a CSRF token or custom header on the refresh endpoint, and note that httpOnly stops theft but not an XSS acting in the page, so CSP and limiting third-party scripts still matter. Second: res.ok is never checked, so a failed login stores the string undefined and authHeaders sends Bearer undefined/null; throw and show an error, only send the header when a token exists. Third-party script should be loaded with a pinned version, SRI or sandboxed iframe and a CSP allowlist. Mention rotating refresh tokens and logout revocation"
},
{
  level: "Hard",
  titleVi: "Client WebSocket dùng chung cho dashboard",
  titleEn: "Shared Live Socket Client",
  lang: "TypeScript",
  topic: "WebSocket reconnect",
  tags: ["TypeScript", "Realtime", "Performance"],
  requirements: "LiveSocket is shared by all dashboard widgets, and 50,000 clients are connected during market hours. When the server restarts during a deploy, clients must reconnect without overloading it. After a reconnect, every active subscription must keep receiving data, and the server can replay messages after a given seq number. Calling close() when the user signs out must stop the socket for good. Widgets may subscribe immediately after the socket is created, and two widgets can listen to the same channel.",
  requirementsVi: "LiveSocket được dùng chung bởi tất cả widget trên dashboard, và có 50,000 client kết nối trong giờ giao dịch. Khi server restart trong lúc deploy, client phải reconnect mà không làm server quá tải. Sau khi reconnect, mọi subscription đang hoạt động phải tiếp tục nhận dữ liệu, và server có thể replay các message sau một số seq cho trước. Gọi close() khi người dùng đăng xuất phải dừng socket hoàn toàn. Widget có thể subscribe ngay sau khi socket được tạo, và hai widget có thể cùng lắng nghe một channel.",
  code: `// lib/liveSocket.ts
type Handler = (data: unknown) => void

export class LiveSocket {
  private ws!: WebSocket
  private handlers = new Map<string, Handler>()
  private lastSeq = 0

  constructor(private url: string) {
    this.connect()
  }

  private connect() {
    this.ws = new WebSocket(this.url)
    this.ws.addEventListener('message', (e) => {
      const msg = JSON.parse(e.data)
      this.lastSeq = msg.seq
      this.handlers.get(msg.channel)?.(msg.data)
    })
    this.ws.addEventListener('close', () => {
      setTimeout(() => this.connect(), 1000)
    })
  }

  subscribe(channel: string, handler: Handler) {
    this.handlers.set(channel, handler)
    this.ws.send(JSON.stringify({ type: 'subscribe', channel }))
    return () => {
      this.handlers.delete(channel)
      this.ws.send(JSON.stringify({ type: 'unsubscribe', channel }))
    }
  }

  close() {
    this.ws.close()
  }
}`,
  criteria: "Severity order: (1) fixed 1s reconnect means all 50,000 clients hit the restarting server in lockstep every second (thundering herd), use exponential backoff with full jitter and a cap (for example min(30s, base*2^n) * random), reset attempts only after the connection has been stable, optionally honor a server-provided retry hint; (2) close() triggers the close listener which reconnects, so signed-out users keep a live socket, add a closedByUser flag and clear the pending timer; (3) subscriptions are not resent after reconnect so widgets silently go stale, keep the set of channels and resubscribe in an open handler; (4) lastSeq is tracked but never sent, so messages during the outage are lost, send resume/since lastSeq on reconnect (or refetch a snapshot if the gap is too old) and detect seq gaps, track seq per channel if the server numbers per channel; (5) subscribe right after construction calls send while CONNECTING and throws InvalidStateError, queue messages until open; (6) Map<string, Handler> lets the second widget overwrite the first and the first unsubscribe removes both and unsubscribes server-side, use Map<string, Set<Handler>> with ref counting. Also JSON.parse without try/catch and malformed frames, consider online/visibility events to reconnect promptly"
},
{
  level: "Hard",
  titleVi: "Chat hỗ trợ khách hàng qua WebSocket có xác thực",
  titleEn: "Support Chat Socket Authentication",
  lang: "Node.js · TypeScript",
  topic: "WebSocket authentication",
  tags: ["Node.js", "TypeScript", "Realtime", "Auth", "Security"],
  requirements: "Customers chat with support agents over a WebSocket, and each conversation must only reach that customer and the assigned agents. Access tokens expire after 15 minutes, while a chat can stay open for hours. Load balancer and proxy access logs are retained for 90 days and are readable by the operations team. Message text is typed by customers and must be displayed as plain text. Other websites must not be able to open a socket on behalf of a logged-in user.",
  requirementsVi: "Khách hàng chat với nhân viên hỗ trợ qua WebSocket, và mỗi cuộc hội thoại chỉ được tới khách hàng đó và các agent được phân công. Access token hết hạn sau 15 phút, trong khi một cuộc chat có thể mở hàng giờ. Access log của load balancer và proxy được lưu 90 ngày và đội vận hành có thể đọc. Nội dung message do khách hàng nhập và phải được hiển thị dưới dạng văn bản thuần. Website khác không được phép mở socket thay mặt người dùng đã đăng nhập.",
  code: `// client/supportSocket.ts
export function openSupportSocket(token: string) {
  const ws = new WebSocket('wss://support.example.com/ws?token=' + token)
  ws.onmessage = (e) => {
    const box = document.getElementById('chat')!
    box.innerHTML += JSON.parse(e.data).html
  }
  ws.onclose = () => setTimeout(() => openSupportSocket(token), 2000)
  return ws
}

// server/ws.ts
import { WebSocketServer } from 'ws'
import { verifyToken, getSessionFromCookie } from './auth'

const wss = new WebSocketServer({ port: 8080 })

wss.on('connection', (socket, req) => {
  const url = new URL(req.url!, 'http://localhost')
  const user = verifyToken(url.searchParams.get('token')) ?? getSessionFromCookie(req.headers.cookie)
  if (!user) return socket.close(4401, 'unauthorized')

  socket.on('message', (raw) => {
    const msg = JSON.parse(raw.toString())
    for (const client of wss.clients) {
      client.send(JSON.stringify({ html: '<b>' + user.name + '</b>: ' + msg.text }))
    }
  })
})`,
  criteria: "Critical first: (1) every message is broadcast to all connected clients, so any customer sees every other conversation, track conversationId per socket, authorize membership on join and send only to that room; (2) server concatenates user-controlled name and text into HTML and the client appends it with innerHTML, stored XSS against agents (who have elevated access), send structured data and render with textContent/React text, escape on output not input; (3) the cookie fallback with no Origin check enables Cross-Site WebSocket Hijacking since browsers send cookies on cross-site WebSocket handshakes and CORS does not apply, validate req.headers.origin against an allowlist in verifyClient/upgrade, or drop cookie auth. (4) JWT in the query string lands in LB/proxy logs and history for 90 days, use a short-lived single-use ticket from an authenticated POST, or send the token in the first message/Sec-WebSocket-Protocol. (5) token expiry is only checked at handshake, so a revoked or expired user keeps the socket for hours; server should close with 4401 at exp (or require re-auth messages) and the client should refresh the token then reconnect, while the current client reconnects forever with the same expired token and fixed 2s delay, add backoff and stop on auth failure. Also JSON.parse without try/catch crashes the handler, validate message size/schema and rate limit"
},
{
  level: "Hard",
  titleVi: "Luồng chat với tin nhắn optimistic",
  titleEn: "Chat Thread Optimistic Messages",
  lang: "React · TypeScript",
  topic: "Message ordering",
  tags: ["React", "TypeScript", "Realtime", "Accessibility", "State & Data"],
  requirements: "The thread shows messages for the current room in the order the server accepted them, and each message has a server-assigned seq. A sent message appears immediately as pending and becomes a normal message once the server confirms it. On a flaky network the client retries, but each message must be stored and shown exactly once. Users who scroll up to read history must not be pulled back to the bottom by new messages. Busy rooms can receive tens of thousands of messages in a session, and screen reader users must hear new messages.",
  requirementsVi: "Thread hiển thị message của room hiện tại theo thứ tự server chấp nhận, và mỗi message có một seq do server gán. Message vừa gửi xuất hiện ngay ở trạng thái pending và trở thành message bình thường khi server xác nhận. Khi mạng chập chờn client sẽ retry, nhưng mỗi message chỉ được lưu và hiển thị đúng một lần. Người dùng cuộn lên đọc lịch sử không được bị kéo xuống cuối khi có message mới. Room đông có thể nhận hàng chục nghìn message trong một phiên, và người dùng screen reader phải nghe được message mới.",
  code: `import { useEffect, useRef, useState } from 'react'
import { socket } from './socket'
import { Composer } from './Composer'

type Msg = { id: string; roomId: string; seq?: number; text: string; pending?: boolean }

export function ChatThread({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState<Msg[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return socket.on('message', (m: Msg) => setMessages((prev) => [...prev, m]))
  }, [roomId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  function send(text: string) {
    const temp = { id: String(Date.now()), roomId, text, pending: true }
    setMessages((prev) => [...prev, temp])
    const attempt = () =>
      socket.emitWithAck('send', { roomId, text }).catch(() => setTimeout(attempt, 2000))
    attempt()
  }

  return (
    <div className="thread">
      {messages.map((m) => (
        <p key={m.id} className={m.pending ? 'pending' : ''}>{m.text}</p>
      ))}
      <div ref={bottomRef} />
      <Composer onSend={send} />
    </div>
  )
}`,
  criteria: "Severity order: (1) duplicates, the optimistic message is never reconciled so it shows twice once the server echo arrives and stays pending forever; generate a client id with crypto.randomUUID (Date.now collides), send it, and replace the pending entry when the ack/echo carries it; (2) retries resend without an idempotency key, so a lost ack creates duplicate stored messages, send the same clientId and have the server dedupe on it; also add an ack timeout (socket.timeout(ms).emitWithAck) since an ack may never arrive, cap retries with backoff and show a failed state with manual retry; (3) ordering, messages are appended in arrival order, insert/sort by server seq and dedupe by id, detect seq gaps and backfill; (4) room switching, the listener ignores m.roomId and messages are not reset, so other rooms leak in and old room history persists, filter by roomId and reset state (or key by roomId). (5) scrollIntoView on every change steals the position, only auto-scroll when the user is already near the bottom, otherwise show a new messages indicator; (6) unbounded array, cap or window the list and virtualize, paginate older history. Accessibility: container role=log with aria-live=polite, announce pending/failed state textually not only by class"
},
{
  level: "Hard",
  titleVi: "Bảng giao dịch thời gian thực tần suất cao",
  titleEn: "Live Trade Tape",
  lang: "React · TypeScript",
  topic: "Stream backpressure",
  tags: ["React", "TypeScript", "Realtime", "Performance"],
  requirements: "The tape receives up to 2,000 trades per second during market open and must keep the page responsive. Only the latest 200 trades need to be visible. The feed occasionally sends heartbeat frames that are not valid JSON. Parents pass symbols as a new array literal on every render. Quick buy orders must never be queued silently behind a stalled connection, and the stream must stop when the tape unmounts.",
  requirementsVi: "Bảng nhận tới 2,000 giao dịch mỗi giây lúc mở cửa thị trường và phải giữ cho trang phản hồi nhanh. Chỉ cần hiển thị 200 giao dịch mới nhất. Feed thỉnh thoảng gửi heartbeat frame không phải JSON hợp lệ. Component cha truyền symbols là một array literal mới ở mỗi lần render. Lệnh quick buy không bao giờ được xếp hàng âm thầm sau một kết nối bị nghẽn, và stream phải dừng khi bảng unmount.",
  code: `import { useEffect, useRef, useState } from 'react'

type Trade = { id: string; symbol: string; price: number; qty: number }

export function TradeTape({ symbols }: { symbols: string[] }) {
  const [trades, setTrades] = useState<Trade[]>([])
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const ws = new WebSocket('wss://stream.example.com/trades')
    wsRef.current = ws
    ws.onopen = () => {
      symbols.forEach((s) => ws.send(JSON.stringify({ op: 'sub', symbol: s })))
    }
    ws.onmessage = (e) => {
      const trade: Trade = JSON.parse(e.data)
      setTrades((t) => [trade, ...t])
    }
  }, [symbols])

  function quickBuy(symbol: string) {
    wsRef.current!.send(JSON.stringify({ op: 'order', symbol, side: 'buy', qty: 1 }))
  }

  return (
    <table>
      <tbody>
        {trades.map((t, i) => (
          <tr key={i}>
            <td>{t.symbol}</td>
            <td>{t.price.toFixed(2)}</td>
            <td>{t.qty}</td>
            <td><button onClick={() => quickBuy(t.symbol)}>Buy</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}`,
  criteria: "Severity order: (1) no cleanup plus symbols in deps means a new socket on every parent render (new array literal) and none is ever closed, leaking connections and duplicating trades, return () => ws.close() and depend on a stable key such as symbols.join(',') or diff sub/unsub on the open socket; (2) setState per message at 2,000/s causes a render storm and copies an ever-growing array, buffer incoming trades in a ref and flush once per requestAnimationFrame or every 100-250ms, and slice to 200 (unbounded memory otherwise); (3) JSON.parse throws on heartbeat frames, wrap in try/catch or check the frame type and validate shape; (4) quickBuy sends without checking readyState or bufferedAmount, so on a stalled link orders queue invisibly and fire late at stale prices (or throw if CONNECTING/closed), check ws.readyState === OPEN and bufferedAmount below a threshold, otherwise disable the button/show an error, and use an idempotent order id with server ack, or send orders over a REST endpoint. (5) key={i} with prepending makes React reuse rows for different trades, use t.id. Trade-offs: rAF batching vs latency, virtualized table if more rows needed, moving parsing to a Worker under extreme load, React 18 automatic batching does not help across separate socket events"
},
{
  level: "Hard",
  titleVi: "HTTP client tự động refresh token",
  titleEn: "HTTP Client Token Refresh",
  lang: "TypeScript",
  topic: "Token refresh",
  tags: ["TypeScript", "Auth", "State & Data"],
  requirements: "Access tokens last 5 minutes, and the server rotates refresh tokens so each refresh token can be used only once. When several requests fail with 401 at the same time, the user must stay signed in. Each failed request is retried at most once with the new token. If the refresh itself fails, the user is sent to /login instead of looping. Callers sometimes pass a Headers object or a streamed request body.",
  requirementsVi: "Access token có hiệu lực 5 phút, và server xoay vòng refresh token nên mỗi refresh token chỉ dùng được một lần. Khi nhiều request cùng lúc bị lỗi 401, người dùng phải vẫn giữ trạng thái đăng nhập. Mỗi request lỗi chỉ được retry tối đa một lần với token mới. Nếu chính việc refresh thất bại, người dùng được chuyển tới /login thay vì lặp vô hạn. Đôi khi nơi gọi truyền vào một object Headers hoặc một request body dạng stream.",
  code: `// lib/http.ts
import { tokenStore } from './tokenStore'

async function refreshTokens() {
  const res = await fetch('/auth/refresh', { method: 'POST', credentials: 'include' })
  const { accessToken } = await res.json()
  tokenStore.set(accessToken)
  return accessToken
}

export async function http(url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: { ...init.headers, Authorization: 'Bearer ' + tokenStore.get() },
  })

  if (res.status === 401) {
    await refreshTokens()
    return http(url, init)
  }
  return res
}

// app/dashboard/load.ts
import * as api from '../../lib/http'

export async function loadDashboard() {
  const [me, orders, alerts] = await Promise.all([
    api.http('/api/me'),
    api.http('/api/orders'),
    api.http('/api/alerts'),
  ])
  return { me: await me.json(), orders: await orders.json(), alerts: await alerts.json() }
}`,
  criteria: "Most severe: (1) concurrent 401s each call refreshTokens, with rotation the first refresh invalidates the token the others send, so the rest fail (or trigger reuse detection that revokes the whole session) and the user is logged out, use a single-flight module-level refreshPromise that all callers await and clear in finally; (2) unbounded recursion, a request that keeps returning 401 (wrong permission, clock skew, refresh not actually fixing it) loops forever, retry once via a flag; (3) refresh failure is not handled, res.ok is not checked so the error JSON stores undefined as the token and the loop continues, on refresh 401/failure clear tokens, broadcast logout and redirect to /login once, and never route the refresh call itself through the retry logic. (4) spreading init.headers drops entries when it is a Headers instance or array, build new Headers(init.headers) and set Authorization; (5) retrying replays init.body, which fails for a consumed ReadableStream body, clone the Request before sending or skip retry for non-replayable bodies, and be careful retrying non-idempotent POSTs. Nice: proactively refresh before exp, queue requests while a refresh is in flight, compare the token used with the current one to avoid refreshing when another request already did, use Promise.allSettled or handle partial failure in loadDashboard"
},
{
  level: "Hard",
  titleVi: "Đăng nhập OpenID Connect cho SPA",
  titleEn: "SPA OpenID Connect Login",
  lang: "React · TypeScript",
  topic: "OAuth 2.0 / OIDC",
  tags: ["React", "TypeScript", "Auth", "Security"],
  requirements: "The SPA signs users in with the company OpenID Connect provider at id.example.com. After login, users return to the page they came from, which is passed as the next query parameter. Another site must not be able to log a victim into the attacker's account or inject a stolen token. The displayed user profile must come from an ID token that was actually issued by the provider for this client and has not expired. Tokens must not remain in browser history or be visible in the address bar after sign-in.",
  requirementsVi: "SPA đăng nhập người dùng bằng OpenID Connect provider của công ty tại id.example.com. Sau khi đăng nhập, người dùng quay lại trang trước đó, được truyền qua query parameter next. Site khác không được phép đăng nhập nạn nhân vào tài khoản của attacker hoặc chèn một token bị đánh cắp. Profile người dùng hiển thị phải lấy từ một ID token thực sự do provider cấp cho client này và chưa hết hạn. Token không được nằm lại trong lịch sử trình duyệt hoặc hiển thị trên thanh địa chỉ sau khi đăng nhập.",
  code: `// lib/oauth.ts
const AUTH_URL = 'https://id.example.com/authorize'

export function startLogin() {
  const next = new URLSearchParams(location.search).get('next') ?? '/'
  const params = new URLSearchParams({
    client_id: 'web-app',
    response_type: 'token id_token',
    redirect_uri: window.location.origin + next,
    scope: 'openid profile',
  })
  window.location.assign(AUTH_URL + '?' + params)
}

// pages/Callback.tsx
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export function Callback() {
  const navigate = useNavigate()
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const idToken = hash.get('id_token')!
    const claims = JSON.parse(atob(idToken.split('.')[1]))
    sessionStorage.setItem('access_token', hash.get('access_token')!)
    sessionStorage.setItem('user', JSON.stringify(claims))
    navigate('/account')
  }, [navigate])
  return <p>Signing you in...</p>
}`,
  criteria: "Severity order: (1) implicit flow (response_type token id_token) is deprecated by OAuth 2.0 Security BCP, switch to authorization code flow with PKCE (random code_verifier kept in sessionStorage, S256 code_challenge), ideally exchanged by a BFF that keeps tokens server-side; (2) no state parameter, so login CSRF and token injection are possible, generate a random state, store it, and reject callbacks whose state does not match, plus a nonce checked against the ID token; (3) ID token is only base64-decoded, never verified, verify signature against the provider JWKS with pinned alg (reject none), and check iss, aud === client_id, exp/iat with small clock skew, and nonce (atob also breaks on base64url); (4) redirect_uri is built from the user-controlled next value, which either fails exact-match or, with loose provider matching, sends tokens to an attacker-chosen path/open redirect, use one fixed registered callback URI and carry next inside state after validating it is a same-origin relative path (starts with / but not //). (5) tokens in the URL fragment stay in history and the callback is pushed, use history.replaceState / navigate(next, { replace: true }) after clearing the hash, code flow avoids tokens in URLs; access token in sessionStorage is readable by XSS, prefer memory or BFF cookie. Handle error/error_description in the callback and missing tokens instead of non-null assertions"
},
{
  level: "Hard",
  titleVi: "Middleware xác thực JWT cho Express",
  titleEn: "Express JWT Auth Middleware",
  lang: "Node.js · TypeScript",
  topic: "JWT verification",
  tags: ["Node.js", "TypeScript", "Auth", "Security"],
  requirements: "Tokens are signed with RS256 by the login route, and the API must reject tokens signed any other way. Admins can be demoted at any time, and a demoted admin must lose admin access within a few minutes. Tokens issued for other internal services share the same signing keys but must not be accepted by this API. Error responses must not reveal implementation details. The session cookie must not be readable by page scripts or sent on cross-site requests.",
  requirementsVi: "Token được ký bằng RS256 bởi route login, và API phải từ chối token được ký theo bất kỳ cách nào khác. Admin có thể bị hạ quyền bất cứ lúc nào, và admin bị hạ quyền phải mất quyền admin trong vòng vài phút. Token cấp cho các internal service khác dùng chung signing key nhưng không được API này chấp nhận. Response lỗi không được để lộ chi tiết triển khai. Session cookie không được để script trên trang đọc hoặc gửi kèm request cross-site.",
  code: `// server/middleware/requireAuth.ts
import jwt from 'jsonwebtoken'
import type { Request, Response, NextFunction } from 'express'
import { getPublicKey } from '../keys'

export function requireAuth(role?: 'admin' | 'member') {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.session ?? req.headers.authorization?.split(' ')[1]
    try {
      const header = jwt.decode(token, { complete: true })?.header
      const key = getPublicKey(header?.kid)
      const payload = jwt.verify(token, key, { ignoreExpiration: true }) as jwt.JwtPayload
      if (role && payload.role !== role) return res.status(403).json({ error: 'forbidden' })
      req.user = { id: payload.sub!, role: payload.role }
      next()
    } catch (err) {
      res.status(401).json({ error: (err as Error).message, stack: (err as Error).stack })
    }
  }
}

// server/routes/login.ts
import { Router } from 'express'
import { sign } from 'jsonwebtoken'
import { checkPassword, privateKey } from '../users'

export const login = Router()

login.post('/login', async (req, res) => {
  const user = await checkPassword(req.body.email, req.body.password)
  if (!user) return res.sendStatus(401)
  const token = sign({ sub: user.id, role: user.role }, privateKey, { algorithm: 'RS256', expiresIn: '30d' })
  res.cookie('session', token)
  res.json({ ok: true })
})`,
  criteria: "Severity order: (1) ignoreExpiration: true accepts expired tokens forever, remove it (allow small clockTolerance); (2) algorithms are not pinned, pass { algorithms: ['RS256'] } so alg none or HS256-with-public-key confusion (older jsonwebtoken or other libraries) is rejected, and treat kid as untrusted input, only look it up in a known key set/JWKS, never as a file path or query; (3) no issuer/audience checks, so tokens minted for other internal services with the same keys are accepted, sign with and verify iss and aud; (4) role is trusted from a 30-day token, a demoted admin keeps admin access for a month, use short-lived access tokens (5-15 minutes) with refresh, and for admin routes re-check the role (or a token version/session revocation) from the database. (5) error response leaks message and stack, return a generic 401 and log details server-side; (6) cookie set without httpOnly, secure, sameSite and maxAge, so XSS can read it and it is sent cross-site, set httpOnly, secure, sameSite lax/strict, path, and add CSRF protection for cookie-auth mutations. Minor: missing token should return 401 before decode, check Bearer scheme explicitly, 403 vs 401 semantics are correct"
},
{
  level: "Hard",
  titleVi: "Đăng xuất trên nhiều tab",
  titleEn: "Multi-Tab Logout Flow",
  lang: "React · TypeScript",
  topic: "Logout and session",
  tags: ["React", "TypeScript", "Auth", "Security", "State & Data"],
  requirements: "The app is used on shared computers in branch offices. After logout, reloading the page or pressing Back must not show any account data. Every open tab of the app must sign out within a second when the user logs out in one of them. A stolen token must stop working on the server after logout. Account data is cached with TanStack Query and served through a CDN.",
  requirementsVi: "Ứng dụng được dùng trên máy tính dùng chung ở các chi nhánh. Sau khi đăng xuất, reload trang hoặc bấm Back không được hiển thị bất kỳ dữ liệu tài khoản nào. Mọi tab đang mở của ứng dụng phải đăng xuất trong vòng một giây khi người dùng đăng xuất ở một tab. Token bị đánh cắp phải ngừng hoạt động trên server sau khi đăng xuất. Dữ liệu tài khoản được cache bằng TanStack Query và phục vụ qua CDN.",
  code: `// auth/AuthProvider.tsx
import { createContext, useContext, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

type Auth = { token: string | null; login: (t: string) => void; logout: () => void }
const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  function login(t: string) {
    localStorage.setItem('token', t)
    setToken(t)
  }

  function logout() {
    setToken(null)
    queryClient.invalidateQueries()
    navigate('/login')
  }

  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)!

// server/routes/account.ts
import { Router } from 'express'
import { requireSession } from './session'

export const account = Router()

account.get('/api/account', requireSession, async (req, res) => {
  res.set('Cache-Control', 'public, max-age=300')
  res.json(await req.db.accounts.findById(req.session.userId))
})`,
  criteria: "Severity order: (1) Cache-Control public, max-age=300 on a per-user endpoint lets the CDN serve one user's account to others and lets the browser/back button replay it, use private, no-store (and Vary/bypass at CDN) for authenticated responses; (2) logout never tells the server, so the token/session stays valid if stolen, call POST /logout that revokes the session and refresh token (deny-list or token version) and clears httpOnly cookies, ideally Clear-Site-Data; (3) the token stays in localStorage, so a reload logs the user straight back in on a shared computer, remove it (and prefer httpOnly cookie over localStorage); (4) invalidateQueries refetches private data with whatever credentials remain instead of dropping it, use queryClient.clear()/removeQueries and cancel in-flight queries, also clear persisted query caches and Service Worker caches. (5) other tabs stay signed in with data on screen, broadcast logout via BroadcastChannel or the storage event and have every tab clear state and redirect, and handle 401 globally as a logout signal; (6) navigate('/login') pushes so Back returns to the protected page, use replace or a full location.replace to drop in-memory state. Mention trade-off of full reload (simplest way to wipe memory) versus SPA navigation"
},
]
