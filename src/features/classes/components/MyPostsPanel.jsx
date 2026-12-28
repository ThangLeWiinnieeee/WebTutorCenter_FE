import { useEffect, useState } from "react";
import AOS from "aos";

import {
  ArrowRight,
  Award,
  BookOpenText,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FilePlus2,
  FileText,
  GraduationCap,
  Handshake,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  Star,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import Modal from "@/components/shared/Modal";
import {
  completeClassThunk,
  deleteClassThunk,
  fetchMyPostsThunk,
} from "@/features/classes/store/classThunks";
import {
  formatDateTime,
  formatPrice,
  formatStudentGender,
  hasClassStarted,
  requiredSessionCount,
} from "@/features/classes/utils/classFormatters";
import { CLASS_STATUS_META } from "@/features/classes/utils/classStatus";
import Pagination from "@/components/shared/Pagination";
import ClassApplicantsDialog from "@/features/classes/components/ClassApplicantsDialog";
import { OCCUPATION_STATUS_LABEL, GENDER_LABEL } from "@/features/tutors/constants";
import ReviewDialog from "@/features/reviews/components/ReviewDialog";
import ClassAttendanceDialog from "@/features/attendance/components/ClassAttendanceDialog";
import { ATTENDANCE_SESSION_UPDATED_EVENT } from "@/features/attendance/constants/attendanceDisplay";
import { connectSocket } from "@/services/socket";

const PAGE_SIZE = 5;

// Nhãn màu thể hiện trạng thái vòng đời của bài đăng.
const StatusBadge = ({ status }) => {
  const meta = CLASS_STATUS_META[status] || CLASS_STATUS_META.open;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
};

// Lời mời không thành → BE đã chuyển bài sang công khai.
const FAILED_INVITE_TEXT = {
  invite_declined: "Gia sư đã từ chối dạy lớp này.",
  rejected: "Admin đã từ chối gia sư này.",
  cancelled: "Gia sư đã hủy nhận lớp này.",
};

// Bảng bài đăng của người dùng: xem ứng viên, sửa, xóa và xác nhận hoàn thành.
export default function MyPostsPanel() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { myPosts, myPostsPagination, loadingMyPosts, error } = useSelector((state) => state.classes);
  const [page, setPage] = useState(1);
  const [completingId, setCompletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  // Bài đăng đang mở hộp thoại "Gia sư ứng tuyển"
  const [applicantsPost, setApplicantsPost] = useState(null);
  // Bài đăng đang mở hộp thoại "Đánh giá gia sư"
  const [reviewTarget, setReviewTarget] = useState(null);
  // Bài đăng đang mở hộp thoại "Điểm danh buổi học"
  const [attendanceClass, setAttendanceClass] = useState(null);

  const openAttendance = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setAttendanceClass(item);
  };

  // Mở danh sách gia sư ứng tuyển (chặn điều hướng của thẻ Link bao ngoài)
  const openApplicants = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setApplicantsPost(item);
  };

  // Mở hộp thoại đánh giá gia sư (chỉ với lớp đã hoàn thành, chưa đánh giá)
  const openReview = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setReviewTarget(item);
  };

  // Người đăng xác nhận hoàn thành lớp (lớp đang ở trạng thái matched)
  const handleComplete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setCompletingId(id);
    const result = await dispatch(completeClassThunk(id));
    setCompletingId(null);
    if (!result.error) {
      dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }));
    }
  };

  // Sửa bài: điều hướng sang form ở chế độ chỉnh sửa
  const handleEdit = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/find-tutor/edit/${id}`);
  };

  // Mở hộp xác nhận xóa
  const openDelete = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget(item);
  };

  // Xác nhận xóa bài đăng đang chọn.
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await dispatch(deleteClassThunk(deleteTarget.id));
    setDeleting(false);
    if (!result.error) {
      setDeleteTarget(null);
      dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }));
    }
  };

  useEffect(() => {
    const loadPosts = () => dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }));
    loadPosts();

    // Realtime: gia sư vừa đóng phí hoặc một buổi học đổi trạng thái → các nút của lớp phải đổi theo.
    // connectSocket (không phải getSocket): effect này có thể chạy trước ChatSocketProvider.
    const socket = connectSocket();
    if (!socket) return undefined;
    socket.on("class:fee_paid", loadPosts);
    socket.on(ATTENDANCE_SESSION_UPDATED_EVENT, loadPosts);
    return () => {
      socket.off("class:fee_paid", loadPosts);
      socket.off(ATTENDANCE_SESSION_UPDATED_EVENT, loadPosts);
    };
  }, [dispatch, page]);

  const totalPages = myPostsPagination?.totalPages || 1;
  const totalItems = myPostsPagination?.totalItems || 0;

  // Đổi trang thì cuộn lên đầu để xem từ mục đầu tiên
  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Đăng ký lại phần tử AOS khi danh sách tải bất đồng bộ hoặc đổi trang.
  useEffect(() => {
    AOS.refreshHard();
  }, [loadingMyPosts, myPosts.length]);

  return (
    <div className="space-y-5">
      {/* Heading */}
      <div
        className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-white px-6 py-5 shadow-sm"
        data-aos="fade-down"
        data-aos-duration="550"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Bài đăng của tôi</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Các bài đăng tìm gia sư bạn đã tạo {totalItems > 0 ? `(${totalItems})` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/find-tutor">
            <Button className="h-10 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700">
              <FilePlus2 className="mr-2 h-4 w-4" />
              Đăng bài mới
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={() => dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }))}
            disabled={loadingMyPosts}
            className="h-10 rounded-lg border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loadingMyPosts ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Loading */}
      {loadingMyPosts && (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              data-aos="fade-up"
              data-aos-delay={i * 80}
              data-aos-duration="450"
            >
              <div className="animate-pulse space-y-3">
                <div className="h-5 w-1/3 rounded bg-slate-200" />
                <div className="h-6 w-2/3 rounded bg-slate-200" />
                <div className="grid grid-cols-3 gap-3">
                  <div className="h-10 rounded bg-slate-200" />
                  <div className="h-10 rounded bg-slate-200" />
                  <div className="h-10 rounded bg-slate-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loadingMyPosts && error && myPosts.length === 0 && (
        <div
          className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm"
          data-aos="fade-up"
          data-aos-duration="550"
        >
          {error}
        </div>
      )}

      {/* Empty */}
      {!loadingMyPosts && !error && myPosts.length === 0 && (
        <div
          className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm"
          data-aos="fade-up"
          data-aos-duration="600"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FileText className="h-7 w-7" />
          </div>
          <p className="text-base font-semibold text-slate-700">Bạn chưa đăng bài tìm gia sư nào</p>
          <p className="max-w-md text-sm text-slate-500">
            Tạo bài đăng để tìm gia sư phù hợp cho nhu cầu học tập của bạn.
          </p>
          <Link to="/find-tutor">
            <Button className="mt-2 h-10 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700">
              <FilePlus2 className="mr-1.5 h-4 w-4" />
              Đăng bài tìm gia sư
            </Button>
          </Link>
        </div>
      )}

      {/* List */}
      {!loadingMyPosts &&
        myPosts.map((item, idx) => (
          <Link
            key={item.id}
            to={`/classes/${item.id}`}
            data-aos="fade-up"
            data-aos-delay={idx * 150}
            data-aos-duration="600"
            className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-[box-shadow,border-color] duration-200 ease-out hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    Mã lớp {item.classCode}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <h4 className="mt-2 line-clamp-2 text-lg font-semibold leading-tight text-slate-900">
                  {item.subject} -{" "}
                  {item.summary || `Cần Gia Sư tại ${item.districtName || ""}, ${item.provinceName || ""}`}
                </h4>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 className="h-3.5 w-3.5" />
                  <span>Đăng lúc {formatDateTime(item.createdAt)}</span>
                </div>
              </div>

              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-xs uppercase tracking-wide text-emerald-700">Học phí / buổi</p>
                <p className="mt-0.5 text-xl font-bold leading-none text-emerald-700">
                  {formatPrice(item.feePerSession)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2 text-slate-600">
                <BookOpenText className="h-4 w-4 text-emerald-600" />
                <span>{item.subject}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Users className="h-4 w-4 text-emerald-600" />
                <span>
                  {item.studentCount} học viên
                  {item.studentGender ? ` (${formatStudentGender(item.studentGender)})` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <CalendarClock className="h-4 w-4 text-emerald-600" />
                <span>
                  {item.sessionsPerWeek} buổi/tuần ({item.minutesPerSession} phút)
                </span>
              </div>
            </div>

            {item.matchedTutor && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-sky-200">
                    {item.matchedTutor.avatar ? (
                      <img
                        src={item.matchedTutor.avatar}
                        alt={item.matchedTutor.fullName || "Gia sư"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-sky-600">
                        {(item.matchedTutor.fullName || "?").charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-2 py-0.5 text-xs font-semibold text-sky-700">
                        <UserCheck className="h-3.5 w-3.5" />
                        Gia sư đã nhận lớp
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.matchedTutor.fullName || "Gia sư"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <Award className="h-3.5 w-3.5" />
                        Đã dạy {item.matchedTutor.totalClassesAccepted || 0} lớp
                      </span>
                      {item.matchedTutor.occupationStatus && (
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {OCCUPATION_STATUS_LABEL[item.matchedTutor.occupationStatus] ||
                            item.matchedTutor.occupationStatus}
                        </span>
                      )}
                      {item.matchedTutor.gender && (
                        <span>{GENDER_LABEL[item.matchedTutor.gender] || ""}</span>
                      )}
                    </div>
                    {item.matchedTutor.schoolName && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {item.matchedTutor.schoolName}
                        {item.matchedTutor.graduationYear ? ` · TN ${item.matchedTutor.graduationYear}` : ""}
                      </p>
                    )}
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      {item.matchedTutor.phone || "SĐT sẽ hiển thị sau khi gia sư hoàn tất phí nhận lớp"}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Admin đã duyệt gia sư này cho bài đăng của bạn.
                  {item.matchedTutor.phone &&
                    " Bạn có thể liên hệ trực tiếp với gia sư qua số điện thoại trên."}
                </p>
              </div>
            )}

            {item.invitedTutor && ["open", "expired"].includes(item.status) && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div
                  className={`rounded-xl border p-3 ${
                    FAILED_INVITE_TEXT[item.invitedTutor.status]
                      ? "border-rose-200 bg-rose-50/60"
                      : item.invitedTutor.status === "selected"
                        ? "border-sky-200 bg-sky-50/60"
                        : "border-amber-200 bg-amber-50/60"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-brand/20 bg-white px-2 py-0.5 text-xs font-semibold text-brand">
                      <Handshake className="h-3.5 w-3.5" />
                      Gia sư được mời
                    </span>
                    <span className="font-semibold text-slate-900">
                      {item.invitedTutor.tutor?.fullName || "Gia sư"}
                    </span>
                    {item.invitedTutor.tutor?.occupationStatus && (
                      <span className="text-xs text-slate-500">
                        {OCCUPATION_STATUS_LABEL[item.invitedTutor.tutor.occupationStatus] ||
                          item.invitedTutor.tutor.occupationStatus}
                      </span>
                    )}
                  </div>
                  {item.invitedTutor.status === "invited" && (
                    <p className="mt-2 text-sm font-medium text-amber-700">
                      Đã gửi lời mời — đang chờ gia sư phản hồi. Bạn chưa thể sửa bài cho tới khi gia sư trả lời.
                    </p>
                  )}
                  {item.invitedTutor.status === "selected" && (
                    <p className="mt-2 text-sm font-medium text-sky-700">
                      Gia sư đã đồng ý nhận lớp — đang chờ admin xét duyệt.
                    </p>
                  )}
                  {FAILED_INVITE_TEXT[item.invitedTutor.status] && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-rose-700">
                        {FAILED_INVITE_TEXT[item.invitedTutor.status]}
                      </p>
                      {item.invitedTutor.status === "invite_declined" && item.invitedTutor.declineReason && (
                        <p className="mt-1 rounded-lg bg-white/70 px-3 py-1.5 text-xs text-slate-600">
                          <span className="font-medium text-slate-500">Lý do:</span>{" "}
                          {item.invitedTutor.declineReason}
                        </p>
                      )}
                      {item.status === "open" && (
                        <p className="mt-1.5 text-sm text-slate-600">
                          Bài đăng đã chuyển sang công khai để gia sư khác ứng tuyển. Bạn có thể sửa hoặc xóa
                          bài khi chưa có ai ứng tuyển.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BE chỉ trả SĐT gia sư đã ghép khi đã đóng phí nhận lớp → phone null nghĩa là chưa đóng phí. */}
            {item.status === "matched" && item.matchedTutor?.phone === null && (
              <p className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-sm font-medium text-amber-700">
                <Clock3 className="h-4 w-4 shrink-0" />
                Đang chờ gia sư đóng phí nhận lớp. Sau đó bạn mới có thể điểm danh và xác nhận hoàn thành.
              </p>
            )}

            {item.status === "matched" && item.matchedTutor?.phone !== null && (
              <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3">
                {/* Đang xin hủy mà chưa có buổi hợp lệ nào thì có thể chưa đóng phí → mở điểm danh chỉ gặp lỗi. */}
                {(item.matchedTutor || item.validSessionCount > 0) && (
                  <Button
                    type="button"
                    onClick={(e) => openAttendance(e, item)}
                    className={`h-9 rounded-lg px-4 text-sm font-semibold ${
                      hasClassStarted(item)
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                    }`}
                  >
                    <ClipboardCheck className="mr-2 h-4 w-4" />
                    {hasClassStarted(item) ? "Điểm danh buổi học" : "Lớp chưa bắt đầu"}
                  </Button>
                )}
                {!item.matchedTutor ? (
                  <p className="text-sm font-medium text-amber-700">
                    Gia sư đang xin hủy lớp — đang chờ admin xử lý.
                  </p>
                ) : item.completedByPoster ? (
                  <p className="text-sm font-medium text-amber-600">
                    Bạn đã xác nhận hoàn thành — đang chờ gia sư xác nhận.
                  </p>
                ) : (
                  <Button
                    type="button"
                    onClick={(e) => handleComplete(e, item.id)}
                    disabled={completingId === item.id || item.validSessionCount < requiredSessionCount(item)}
                    className="h-9 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    {completingId === item.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                    )}
                    Xác nhận đã hoàn thành
                  </Button>
                )}
                {item.matchedTutor && item.validSessionCount < requiredSessionCount(item) && (
                  <p className="text-sm text-slate-500">
                    Đã có {item.validSessionCount}/{requiredSessionCount(item)} buổi hợp lệ, đủ buổi mới xác
                    nhận được.
                  </p>
                )}
              </div>
            )}

            {item.status === "completed" && item.matchedTutor && (
              <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={(e) => openAttendance(e, item)}
                  className="h-9 rounded-lg border-indigo-200 px-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  Lịch sử điểm danh
                </Button>
                {item.reviewed ? (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    Bạn đã đánh giá gia sư cho lớp này.
                  </p>
                ) : (
                  <Button
                    type="button"
                    onClick={(e) => openReview(e, item)}
                    className="h-9 rounded-lg bg-amber-500 px-4 text-sm font-semibold text-white hover:bg-amber-600"
                  >
                    <Star className="mr-2 h-4 w-4" />
                    Đánh giá gia sư
                  </Button>
                )}
              </div>
            )}

            {item.status === "open" && item.applicantCount > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <Button
                  type="button"
                  onClick={(e) => openApplicants(e, item)}
                  className="h-9 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Users className="mr-2 h-4 w-4" />
                  Gia sư ứng tuyển ({item.applicantCount})
                </Button>
              </div>
            )}

            {(item.status === "open" || item.status === "expired") && !item.hasActiveApplications && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {item.status === "open" && item.invitedTutor?.status !== "invited" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => handleEdit(e, item.id)}
                    className="h-9 rounded-lg border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Sửa bài
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={(e) => openDelete(e, item)}
                  className="h-9 rounded-lg border-rose-200 px-3 text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Xóa bài
                </Button>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
              <div className="flex items-center gap-2 text-slate-500">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span className="line-clamp-1">
                  {item.provinceName && item.districtName
                    ? `${item.provinceName}, ${item.districtName}`
                    : item.locationLabel}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700 transition group-hover:gap-2">
                Xem chi tiết
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}

      {/* Pagination */}
      {!loadingMyPosts && myPosts.length > 0 && totalPages > 1 && (
        <div data-aos="fade-up" data-aos-delay="100" data-aos-duration="500">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            className="pt-2"
          />
        </div>
      )}

      {/* Hộp thoại danh sách gia sư ứng tuyển + chọn gia sư */}
      <ClassApplicantsDialog
        open={!!applicantsPost}
        post={applicantsPost}
        onClose={() => setApplicantsPost(null)}
        onSelected={() => dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }))}
      />

      {/* Hộp thoại đánh giá gia sư (lớp đã hoàn thành) */}
      <ReviewDialog
        open={!!reviewTarget}
        classItem={reviewTarget}
        tutor={reviewTarget?.matchedTutor}
        onClose={() => setReviewTarget(null)}
        onSuccess={() => dispatch(fetchMyPostsThunk({ page, limit: PAGE_SIZE }))}
      />

      {/* Hộp thoại điểm danh buổi học */}
      <ClassAttendanceDialog
        open={!!attendanceClass}
        classId={attendanceClass?.id}
        onClose={() => setAttendanceClass(null)}
      />

      {/* Hộp xác nhận xóa bài đăng */}
      {deleteTarget && (
        <Modal onClose={() => setDeleteTarget(null)} panelClassName="rounded-2xl">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-900">Xóa bài đăng?</h3>
              <p className="mt-1 text-sm text-slate-600">
                Bạn có chắc muốn xóa bài đăng{" "}
                <span className="font-semibold">Mã lớp {deleteTarget.classCode}</span> ({deleteTarget.subject}
                )? Hành động này sẽ gỡ bài khỏi danh sách của bạn.
              </p>
              {deleteTarget.promoCode && (
                <p className="mt-2 text-sm text-emerald-700">
                  Nếu lớp chưa học buổi nào, mã ưu đãi {deleteTarget.promoCode} được trả lại để dùng cho bài khác.
                </p>
              )}
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="h-10 rounded-lg border-slate-300 text-slate-700"
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={deleting}
              className="h-10 rounded-lg bg-rose-600 text-white hover:bg-rose-700"
            >
              {deleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Xóa bài
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
