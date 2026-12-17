// Các bước tìm gia sư và lý do chọn trung tâm trên trang chủ. Chỉ nêu tính năng hệ thống đang có.
export const HOW_IT_WORKS = [
  { title: "Đăng tin hoặc mời gia sư", description: "Điền môn, khu vực, lịch học và xem báo giá ngay." },
  { title: "Chọn gia sư", description: "Xem hồ sơ các gia sư ứng tuyển và chọn người phù hợp." },
  { title: "Admin duyệt lớp", description: "Trung tâm kiểm tra rồi kết nối hai bên." },
  { title: "Học và đánh giá", description: "Xác nhận từng buổi học, đánh giá gia sư khi kết thúc." },
];

export const INTRO_SECTIONS = [
  {
    id: "verified-tutors",
    title: "Hồ sơ gia sư được kiểm duyệt",
    description:
      "Gia sư phải nộp CCCD cùng bằng cấp hoặc thẻ sinh viên. Admin duyệt hồ sơ trước khi gia sư được nhận lớp.",
    icon: "shield",
  },
  {
    id: "your-choice",
    title: "Bạn là người chọn gia sư",
    description:
      "Đăng tin để gia sư ứng tuyển, hoặc mời thẳng gia sư bạn thích. Lớp chỉ được giao cho người bạn đã chọn.",
    icon: "users",
  },
  {
    id: "clear-price",
    title: "Biết học phí trước khi đăng",
    description:
      "Hệ thống báo giá theo môn, số buổi và thời lượng, trừ sẵn mã ưu đãi, trước khi bạn xác nhận đăng tin.",
    icon: "price",
  },
  {
    id: "attendance",
    title: "Điểm danh từng buổi",
    description:
      "Gia sư gửi ảnh lúc bắt đầu và kết thúc, người học xác nhận. Buổi nào có vấn đề, bạn gửi phản ánh để admin xử lý.",
    icon: "camera",
  },
  {
    id: "real-reviews",
    title: "Đánh giá từ lớp học thật",
    description:
      "Chỉ người đã hoàn thành lớp mới được đánh giá, mỗi lớp một lần, nên điểm sao phản ánh đúng trải nghiệm.",
    icon: "star",
  },
  {
    id: "support",
    title: "Nhắn tin trực tiếp với admin",
    description:
      "Có thắc mắc về lớp học, thanh toán hay hồ sơ, bạn nhắn cho admin ngay trên trang và theo dõi câu trả lời tại đó.",
    icon: "chat",
  },
];
