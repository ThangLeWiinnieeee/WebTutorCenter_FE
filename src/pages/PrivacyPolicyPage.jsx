import ContractTemplate from "@/features/classes/components/ContractTemplate";

// Nội dung phải khớp dữ liệu thật sự được lưu/chia sẻ: thêm loại dữ liệu hoặc bên thứ ba mới thì sửa ở đây.
const POLICY_HTML = `
<h1>Chính sách bảo mật</h1>
<p>Cập nhật lần cuối: 29/12/2026</p>
<p>Chính sách này giải thích WebTutorCenter thu thập dữ liệu nào của bạn, dùng để làm gì, chia sẻ với ai và bạn có quyền gì. Chính sách áp dụng cho website và ứng dụng di động WebTutorCenter.</p>

<h2>1. Dữ liệu chúng tôi thu thập</h2>
<ul>
  <li><strong>Tài khoản:</strong> họ tên, email, số điện thoại, giới tính, ngày sinh, ảnh đại diện và mật khẩu (lưu ở dạng mã hóa một chiều).</li>
  <li><strong>Đăng nhập bằng Google:</strong> họ tên, email và ảnh đại diện từ tài khoản Google của bạn. Chúng tôi không đọc email, danh bạ hay tệp của bạn.</li>
  <li><strong>Hồ sơ gia sư:</strong> trường học, nghề nghiệp, môn dạy, khu vực, lịch dạy, phần giới thiệu, ảnh căn cước công dân (CCCD), thẻ sinh viên và bằng cấp.</li>
  <li><strong>Lớp học:</strong> bài đăng tìm gia sư, số điện thoại liên hệ, địa điểm học, đơn nhận lớp, đánh giá, thời gian và ảnh điểm danh.</li>
  <li><strong>Thanh toán:</strong> số tiền, mã giao dịch, cổng thanh toán và trạng thái. Chúng tôi không lưu số thẻ hay thông tin đăng nhập ngân hàng.</li>
  <li><strong>Trao đổi:</strong> tin nhắn và ảnh bạn gửi cho quản trị viên, câu hỏi bạn gửi cho trợ lý ảo.</li>
  <li><strong>Thiết bị:</strong> tên và loại thiết bị đăng nhập, thời gian sử dụng gần nhất.</li>
</ul>

<h2>2. Mục đích sử dụng</h2>
<ul>
  <li>Tạo và bảo vệ tài khoản, gửi mã xác thực và email nhắc lịch lớp.</li>
  <li>Xác minh danh tính, bằng cấp của gia sư và ngăn tài khoản trùng hoặc giả mạo.</li>
  <li>Kết nối học viên với gia sư, điểm danh, thanh toán và giải quyết tranh chấp.</li>
  <li>Gợi ý gia sư, lớp học phù hợp và trả lời yêu cầu hỗ trợ.</li>
</ul>
<p>Chúng tôi không bán dữ liệu cá nhân và không dùng dữ liệu nhận từ Google để quảng cáo.</p>

<h2>3. Ai có thể xem dữ liệu</h2>
<ul>
  <li><strong>Mọi người:</strong> thông tin giới thiệu trên hồ sơ gia sư đã duyệt, bằng cấp gia sư chọn công khai, đánh giá và nội dung bài đăng tìm gia sư.</li>
  <li><strong>Gia sư đã được duyệt và đã đóng phí nhận lớp:</strong> số điện thoại và địa điểm học chi tiết của lớp đó. Người đăng cũng được xem thông tin liên hệ của gia sư này.</li>
  <li><strong>Quản trị viên:</strong> dữ liệu cần thiết để duyệt hồ sơ, hỗ trợ và xử lý tranh chấp, gồm cả ảnh CCCD.</li>
</ul>

<h2>4. Bên thứ ba xử lý dữ liệu</h2>
<ul>
  <li><strong>Google:</strong> đăng nhập và gửi email.</li>
  <li><strong>Cloudinary:</strong> lưu trữ hình ảnh.</li>
  <li><strong>VNPay, MoMo, ZaloPay:</strong> xử lý thanh toán khi bạn chọn cổng tương ứng.</li>
  <li><strong>Groq:</strong> tạo câu trả lời cho trợ lý ảo. Vì vậy bạn không nên nhập thông tin nhạy cảm vào khung trợ lý ảo.</li>
  <li><strong>Nhà cung cấp máy chủ và cơ sở dữ liệu</strong> (Vercel, Render, MongoDB Atlas): vận hành hệ thống.</li>
</ul>
<p>Các bên này có thể xử lý dữ liệu bên ngoài Việt Nam. Chúng tôi cũng có thể cung cấp dữ liệu khi cơ quan có thẩm quyền yêu cầu theo pháp luật.</p>

<h2>5. Thời gian lưu trữ</h2>
<p>Dữ liệu được lưu trong thời gian bạn sử dụng dịch vụ. Mã xác thực và đăng ký chưa hoàn tất tự xóa khi hết hạn; thông báo tự xóa sau khi đọc 7 ngày. Khi yêu cầu xóa tài khoản được chấp nhận, chúng tôi xóa dữ liệu của bạn, trừ phần pháp luật yêu cầu giữ lại hoặc cần để giải quyết tranh chấp.</p>

<h2>6. Quyền của bạn</h2>
<ul>
  <li>Xem và sửa thông tin trong trang hồ sơ (một số thay đổi của gia sư cần quản trị viên duyệt).</li>
  <li>Yêu cầu nhận bản sao, sửa hoặc xóa dữ liệu, hoặc rút lại sự đồng ý, bằng cách liên hệ theo mục 9.</li>
  <li>Gỡ quyền truy cập Google của ứng dụng tại myaccount.google.com/permissions.</li>
</ul>

<h2>7. Bảo mật và lưu trữ trên trình duyệt</h2>
<p>Dữ liệu được truyền qua HTTPS và phân quyền truy cập theo vai trò. Chúng tôi dùng cookie và bộ nhớ trình duyệt để giữ đăng nhập và lưu bản nháp, không dùng để theo dõi quảng cáo. Không hệ thống nào an toàn tuyệt đối, nên bạn hãy giữ kín mật khẩu và mã xác thực.</p>

<h2>8. Người chưa đủ 18 tuổi</h2>
<p>Học viên chưa đủ 18 tuổi cần có cha, mẹ hoặc người giám hộ đồng ý và đăng tin thay.</p>

<h2>9. Liên hệ và thay đổi chính sách</h2>
<p>Email: {{email}} – Điện thoại: {{hotlineList}} – Địa chỉ: {{address}}</p>
<p>Khi chính sách thay đổi, chúng tôi cập nhật nội dung và ngày ở đầu trang này.</p>
`;

const PrivacyPolicyPage = () => (
  <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <ContractTemplate html={POLICY_HTML} />
    </div>
  </div>
);

export default PrivacyPolicyPage;
