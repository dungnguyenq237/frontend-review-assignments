// English titles and Vietnamese requirements for the original 20 lessons in lessons.cjs (same order).
module.exports = [
 {
  "titleEn": "Shipping fees",
  "requirementsVi": "Đơn từ $50 được miễn phí giao hàng. Đơn nhỏ hơn tính phí $5. Từ chối subtotal âm hoặc không hợp lệ."
 },
 {
  "titleEn": "Profile save button",
  "requirementsVi": "Chỉ lưu đúng một lần khi bấm nút hoặc nhấn Enter. Không bao giờ điều hướng khỏi trang. Thông báo trạng thái đang lưu và chặn các lần lưu đồng thời."
 },
 {
  "titleEn": "Product sorting",
  "requirementsVi": "Trả về ba sản phẩm rẻ nhất sau khi giảm giá 10%. Giữ nguyên thứ tự và giá gốc trong catalog nguồn."
 },
 {
  "titleEn": "Guest list",
  "requirementsVi": "Có thể xóa khách theo ID. Ghi chú đã nhập phải luôn gắn đúng với khách tương ứng. Không bao giờ mutate dữ liệu ban đầu."
 },
 {
  "titleEn": "Sending invitations",
  "requirementsVi": "Gửi tất cả lời mời đồng thời. Trả về trạng thái cho từng người nhận theo đúng thứ tự đầu vào, kể cả khi một số request thất bại."
 },
 {
  "titleEn": "Countdown timer",
  "requirementsVi": "Bắt đầu từ số giây ban đầu. Đếm ngược mỗi giây một lần về 0. Reset khi giá trị ban đầu thay đổi và dọn dẹp khi unmount."
 },
 {
  "titleEn": "Product variants in the cart",
  "requirementsVi": "Chỉ gộp các dòng trùng cả SKU và size. Mỗi lần bấm tăng thêm một, tối đa bằng tồn kho. Hỗ trợ nhiều lần thêm liên tiếp nhanh."
 },
 {
  "titleEn": "API responses",
  "requirementsVi": "Tải hồ sơ công khai. Phân biệt phản hồi không tồn tại, sai định dạng và không khả dụng. Hồ sơ hợp lệ có name là chuỗi và ID là số."
 },
 {
  "titleEn": "React Form & Derived State",
  "requirementsVi": "Khách hàng có thể đặt số lượng là số nguyên dương, tối đa bằng tồn kho. Giảm giá phải nằm trong khoảng 0% đến 30%. Tổng tiền phải cập nhật theo sản phẩm, số lượng và giảm giá hiện tại mà không cần tải lại. Chặn đặt hàng trùng và xử lý lỗi HTTP lẫn lỗi mạng một cách mượt mà. Giá và giảm giá phải được server xác thực. Hỗ trợ bàn phím và trình đọc màn hình."
 },
 {
  "titleEn": "Paginated search",
  "requirementsVi": "Chỉ hiển thị kết quả của truy vấn và trang mới nhất. Quay về trang một khi truy vấn thay đổi. Giữ trạng thái loading và lỗi chính xác khi thay đổi liên tục."
 },
 {
  "titleEn": "Notification context",
  "requirementsVi": "Component chỉ dùng theme không được re-render khi số chưa đọc thay đổi. Cho phép nhiều thông báo liên tiếp mà không mất lượt tăng nào. Giữ các hook công khai dễ sử dụng."
 },
 {
  "titleEn": "Profile picture upload",
  "requirementsVi": "Xem trước file PNG hoặc JPEG tối đa 2 MiB. Giải phóng các bản xem trước cũ. Hiển thị lỗi và giải thích những kiểm tra nào server phải thực hiện lại."
 },
 {
  "titleEn": "User preferences hook",
  "requirementsVi": "Lưu tùy chọn dạng JSON theo từng key. Xử lý SSR, giá trị hỏng, lỗi vượt quota và đổi key mà không ghi đè tùy chọn đã có."
 },
 {
  "titleEn": "Optimistic favorites",
  "requirementsVi": "Hiển thị lượt thích ngay lập tức. Bấm bật/tắt liên tục phải hội tụ về lựa chọn cuối cùng ở cả client và server. Rollback cập nhật thất bại kèm phản hồi hiển thị cho người dùng."
 },
 {
  "titleEn": "Report cache",
  "requirementsVi": "Gộp các lượt đọc đang chạy theo từng tenant và báo cáo. Hết hạn kết quả đọc thành công sau 60 giây. Không bao giờ cache lỗi hoặc lộ dữ liệu của tenant khác."
 },
 {
  "titleEn": "Live price feed",
  "requirementsVi": "Chỉ subscribe symbol hiện tại. Giữ 100 tick mới nhất theo đúng thứ tự, không mất dữ liệu khi có burst. Đổi symbol phải xóa các tick cũ."
 },
 {
  "titleEn": "File upload queue",
  "requirementsVi": "Chạy tối đa ba lượt upload cùng lúc. Giữ thứ tự kết quả, kể cả các lượt thất bại. Hủy các upload đang chạy và bỏ qua việc trong hàng đợi khi bị cancel."
 },
 {
  "titleEn": "Draft autosave",
  "requirementsVi": "Debounce chỉnh sửa 500ms. Không bao giờ để lượt ghi cũ ghi đè bản nháp mới hơn. Khi đổi tài liệu phải tách biệt các lượt lưu đang chờ. Hiển thị xung đột và cho phép thử lại."
 },
 {
  "titleEn": "Safe checkout",
  "requirementsVi": "Thử lại lỗi checkout tạm thời tối đa hai lần. Thanh toán bị timeout không bao giờ được trừ tiền hai lần. Phân biệt checkout mới với lần thử lại. Hiển thị trạng thái chưa chắc chắn cho khách hàng."
 },
 {
  "titleEn": "Inventory synchronization",
  "requirementsVi": "Gộp snapshot ban đầu và các delta realtime mà không bị hở hoặc trùng. Snapshot có version và stock, event có version và delta. Phục hồi sau khi mất kết nối hoặc khi version bị nhảy cóc. Cô lập thay đổi giữa các kho."
 }
]
