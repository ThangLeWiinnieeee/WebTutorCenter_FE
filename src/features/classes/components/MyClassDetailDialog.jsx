import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Ban,
  BookOpenText,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  MapPin,
  PhoneCall,
  RotateCcw,
  UserRound,
  Users,
  X,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import Modal from "@/components/shared/Modal";
import {
  completionRequirementHint,
  formatAvailabilitySlotsDetailed,
  formatClassTutorPrefsSummary,
  formatDate,
  formatDateTime,
  formatPrice,
  formatStudentGender,
} from "@/features/classes/utils/classFormatters";
import { ORIGIN_META, STATUS_META } from "@/features/classes/utils/applicationStatus";
import { cancelApplicationThunk, completeClassThunk } from "@/features/classes/store/classThunks";
import ClassAttendanceDialog from "@/features/attendance/components/ClassAttendanceDialog";
import paymentService from "@/features/payments/services/paymentService";
import voucherService from "@/features/vouchers/services/voucherService";
import classService from "@/features/classes/services/classService";

// Hộp thoại chi tiết đơn nhận lớp của gia sư: xem thông tin, xin hủy, xác nhận hoàn thành.
const MyClassDetailDialog = ({ open, application, onClose, onCancelled, onCompleted }) => {
  const dispatch = useDispatch();
  const cancelling = useSelector((state) => state.classes.cancellingApplication);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [reason, setReason] = useState("");
  const [completing, setCompleting] = useState(false);
  const [showProviderPicker, setShowProviderPicker] = useState(false);
  const [providers, setProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [payingProvider, setPayingProvider] = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const [voucher, setVoucher] = useState(null); // { code, finalAmount } đã được BE kiểm tra
  const [showAttendance, setShowAttendance] = useState(false);

  if (!open || !application) return null;

  const classItem = application.classItem || {};
  // BE là nguồn sự thật: đã duyệt (approved) nhưng CHƯA trả phí thì vẫn khóa
  // (isUnlocked=false, needsFeePayment=true) → hiện nút thanh toán.
  const isUnlocked = Boolean(application.isUnlocked);
  const needsFeePayment = Boolean(application.needsFeePayment);
  const feeAmount = application.feeAmount;
  const status = STATUS_META[application.status] || STATUS_META.pending;
  const StatusIcon = status.icon;
  const origin = ORIGIN_META[application.origin] || ORIGIN_META.apply;
  const OriginIcon = origin.icon;
  const canCancel =
    ["pending", "selected", "approved"].includes(application.status) &&
    classItem.status !== "completed" &&
    !classItem.isRemoved;
  // Gia sư chỉ xác nhận hoàn thành sau khi đã mở khóa (đã trả phí) và lớp đã ghép (matched)
  const canComplete = isUnlocked && classItem.status === "matched";
  const classCompleted = classItem.status === "completed";
  const earlyEndRequested = canComplete && classItem.completedByPoster && Boolean(classItem.earlyEndReason);

  // Xác nhận đã hoàn thành lớp.
  const handleComplete = async () => {
    setCompleting(true);
    const result = await dispatch(completeClassThunk({ id: classItem.id }));
    setCompleting(false);
    if (!result.error) onCompleted?.();
  };

  // Mở bảng chọn cổng thanh toán (nạp danh sách cổng đã cấu hình lần đầu).
  const openProviderPicker = async () => {
    setShowProviderPicker(true);
    setVoucher(null);
    voucherService
      .getMyVouchers({ page: 1, limit: 50 })
      .then((res) => setVouchers((res.data?.data?.vouchers || []).filter((v) => v.status === "active")))
      .catch(() => setVouchers([]));
    if (providers.length > 0 || loadingProviders) return;
    setLoadingProviders(true);
    try {
      const res = await paymentService.providers();
      setProviders(res.data?.data?.providers || []);
    } catch {
      setProviders([]);
    } finally {
      setLoadingProviders(false);
    }
  };

  // Chọn voucher → lấy số tiền còn phải trả từ BE.
  const handleSelectVoucher = async (code) => {
    setVoucher(null);
    if (!code) return;
    try {
      const res = await classService.validatePromo(code, feeAmount);
      setVoucher(res.data.data);
    } catch {
      // axiosInstance đã toast lý do; giữ nguyên mức phí gốc
    }
  };

  // Chọn 1 cổng → khởi tạo thanh toán → rời SPA sang cổng. Lỗi 4xx đã được axiosInstance toast.
  const handlePay = async (providerKey) => {
    setPayingProvider(providerKey);
    try {
      const res = await paymentService.initiateClassFee(application.id, providerKey, voucher?.code);
      const url = res.data?.data?.paymentUrl;
      if (url) window.location.href = url;
      else setPayingProvider(null);
    } catch {
      setPayingProvider(null);
    }
  };

  // Gửi yêu cầu hủy đơn nhận lớp kèm lý do.
  const handleCancelSubmit = async () => {
    if (reason.trim().length < 5) return;
    const result = await dispatch(cancelApplicationThunk({ id: application.id, reason: reason.trim() }));
    if (!result.error) {
      setShowCancelForm(false);
      setReason("");
      onCancelled?.();
    }
  };

  // Đóng hộp thoại và đặt lại trạng thái nội bộ.
  const handleClose = () => {
    setShowCancelForm(false);
    setShowProviderPicker(false);
    setShowAttendance(false);
    setReason("");
    onClose();
  };

  return (
    <>
      <Modal
        onClose={onClose}
        labelledBy="my-class-detail-title"
        panelClassName="flex max-h-[85vh] max-w-2xl flex-col overflow-hidden rounded-2xl p-0"
      >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
              Mã lớp {classItem.classCode}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${origin.className}`}
            >
              <OriginIcon className="h-3.5 w-3.5" />
              {origin.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.className}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {status.label}
            </span>
          </div>
          <h2 id="my-class-detail-title" className="mt-2 text-xl font-bold leading-tight text-slate-900">
            {classItem.subject} -{" "}
            {classItem.summary ||
              `Cần Gia Sư tại ${classItem.districtName || ""}, ${classItem.provinceName || ""}`}
          </h2>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Clock3 className="h-3.5 w-3.5" />
            <span>
              {origin.timeLabel} {formatDateTime(application.createdAt)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Đóng"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
        {/* Rejection reason */}
        {application.status === "rejected" && (
          <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-rose-700">
              <XCircle className="h-4 w-4" />
              Lý do từ chối
            </p>
            <p className="mt-1 text-sm text-rose-700/90">
              {application.rejectionReason || "Admin chưa cung cấp lý do cụ thể."}
            </p>
          </div>
        )}

        {/* Approved + đã thanh toán → mở khóa */}
        {isUnlocked && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Yêu cầu đã được chấp nhận
            </p>
            <p className="mt-1 text-sm text-emerald-700/90">
              Bạn đã có thể xem toàn bộ thông tin chi tiết của lớp và liên hệ phụ huynh.
            </p>
          </div>
        )}

        {/* Approved nhưng chưa trả phí → CTA thanh toán */}
        {needsFeePayment && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-700">
              <CreditCard className="h-4 w-4" />
              Đã được duyệt — cần thanh toán phí nhận lớp
            </p>
            <p className="mt-1 text-sm text-amber-700/90">
              Vui lòng thanh toán phí nhận lớp <span className="font-semibold">{formatPrice(feeAmount)}</span>{" "}
              để mở khóa số điện thoại liên hệ phụ huynh và thông tin chi tiết của lớp.
            </p>
          </div>
        )}

        {/* Học viên xin kết thúc sớm → chờ gia sư xác nhận */}
        {earlyEndRequested && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-sm font-semibold text-amber-700">Học viên yêu cầu kết thúc lớp sớm</p>
            <p className="mt-1 text-sm text-amber-700/90">Lý do: {classItem.earlyEndReason}</p>
            <p className="mt-1 text-sm text-amber-700/90">
              Kiểm tra số buổi điểm danh trước khi xác nhận, vì tiền cọc và học phí được tính theo số buổi đó.
              Nếu không đồng ý, hãy liên hệ admin.
            </p>
          </div>
        )}

        {/* Completed notice */}
        {classCompleted && (
          <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-violet-700">
              <CheckCircle2 className="h-4 w-4" />
              {classItem.earlyEndReason
                ? "Lớp đã kết thúc sớm. Xem thông báo để biết về tiền cọc và học phí."
                : 'Lớp đã hoàn thành — bạn đã nhận mã giảm giá trong "Kho mã giảm giá".'}
            </p>
          </div>
        )}

        {/* Cancellation notice */}
        {(application.status === "cancel_requested" || application.status === "cancelled") &&
          application.cancellationReason && (
            <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-orange-700">
                <RotateCcw className="h-4 w-4" />
                {application.status === "cancel_requested"
                  ? "Yêu cầu hủy đang chờ admin duyệt"
                  : "Đơn đã được hủy"}
              </p>
              <p className="mt-1 text-sm text-orange-700/90">Lý do: {application.cancellationReason}</p>
            </div>
          )}

        {/* Fee */}
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-emerald-700">Học phí / buổi</p>
              <p className="mt-0.5 text-2xl font-bold leading-none text-emerald-700">
                {formatPrice(classItem.feePerSession)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-emerald-700">Ước tính / tháng</p>
              <p className="mt-0.5 text-lg font-semibold text-emerald-700">
                {formatPrice(classItem.feePerMonth)}
              </p>
            </div>
          </div>
        </div>

        {/* Public info grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-100 bg-white px-3 py-3">
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Users className="h-4 w-4 text-emerald-600" />
              Học viên
            </p>
            <p className="text-sm text-slate-700">
              {classItem.studentCount} học viên
              {classItem.studentGender ? ` (${formatStudentGender(classItem.studentGender)})` : ""}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white px-3 py-3">
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <CalendarDays className="h-4 w-4 text-emerald-600" />
              Tần suất học
            </p>
            <p className="text-sm text-slate-700">
              {classItem.sessionsPerWeek} buổi/tuần ({classItem.minutesPerSession} phút/buổi)
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white px-3 py-3">
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <BookOpenText className="h-4 w-4 text-emerald-600" />
              Môn học
            </p>
            <p className="text-sm text-slate-700">{classItem.subject || "-"}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm text-slate-600 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
            <p>Địa điểm: {classItem.locationLabel || "-"}</p>
          </div>
          <div className="flex items-start gap-2">
            <CalendarClock className="mt-0.5 h-4 w-4 text-slate-400" />
            <p>Ngày bắt đầu: {formatDate(classItem.startDate)}</p>
          </div>
          <div className="flex items-start gap-2">
            <UserRound className="mt-0.5 h-4 w-4 text-slate-400" />
            <p>Yêu cầu gia sư: {formatClassTutorPrefsSummary(classItem)}</p>
          </div>
        </div>

        {/* Private / detailed info */}
        {isUnlocked ? (
          <div className="space-y-4 border-t border-slate-100 pt-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <FileText className="h-4 w-4 text-emerald-600" />
                Mô tả chi tiết
              </p>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm leading-relaxed text-slate-700">
                  {classItem.description || "Chưa có mô tả chi tiết cho lớp học này."}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm text-slate-700">
              <PhoneCall className="mt-0.5 h-4 w-4 text-emerald-600" />
              <p>
                SĐT liên hệ phụ huynh:{" "}
                <span className="font-semibold text-slate-900">{classItem.contactPhone || "-"}</span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white px-4 py-4">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Clock3 className="h-4 w-4 text-emerald-600" />
                Thời gian có thể học (theo khung đã chọn)
              </p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {formatAvailabilitySlotsDetailed(classItem.availabilitySlots)}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
              <Lock className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">Thông tin chi tiết đang được ẩn</p>
            <p className="max-w-md text-sm text-slate-500">
              {needsFeePayment ? (
                <>
                  Mô tả đầy đủ, số điện thoại liên hệ và khung giờ cụ thể của lớp chỉ hiển thị sau khi bạn{" "}
                  <span className="font-medium text-emerald-700">thanh toán phí nhận lớp</span>.
                </>
              ) : (
                <>
                  Mô tả đầy đủ, số điện thoại liên hệ và khung giờ cụ thể của lớp chỉ hiển thị sau khi yêu cầu
                  nhận lớp của bạn được admin <span className="font-medium text-emerald-700">chấp nhận</span>.
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 px-6 py-4">
        {showCancelForm ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">
              {application.status === "approved" && application.feePaid
                ? "Nêu lý do xin hủy lớp đã nhận (cần admin duyệt):"
                : "Nêu lý do hủy đơn:"}
            </p>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Lý do hủy (ít nhất 5 ký tự)..."
              className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:border-slate-400 focus-visible:outline-none"
            />
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCancelForm(false);
                  setReason("");
                }}
                disabled={cancelling}
              >
                Quay lại
              </Button>
              <Button
                type="button"
                onClick={handleCancelSubmit}
                disabled={cancelling || reason.trim().length < 5}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                {cancelling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Xác nhận hủy
              </Button>
            </div>
          </div>
        ) : showProviderPicker ? (
          <div className="space-y-3">
            <p className="text-sm font-medium text-slate-700">
              Chọn cổng thanh toán phí nhận lớp{" "}
              <span className="font-semibold text-emerald-700">
                {formatPrice(voucher?.finalAmount ?? feeAmount)}
              </span>
              {voucher && <span className="ml-1 text-slate-400 line-through">{formatPrice(feeAmount)}</span>}:
            </p>
            {vouchers.length > 0 && (
              <label className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                Mã giảm giá của bạn
                <select
                  value={voucher?.code ?? ""}
                  onChange={(e) => handleSelectVoucher(e.target.value)}
                  disabled={Boolean(payingProvider)}
                  className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
                >
                  <option value="">Không dùng mã</option>
                  {vouchers.map((v) => (
                    <option key={v.id} value={v.code}>
                      {v.code}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {loadingProviders ? (
              <p className="text-sm text-slate-500">Đang tải cổng thanh toán...</p>
            ) : providers.length === 0 ? (
              <p className="text-sm text-rose-600">
                Chưa có cổng thanh toán nào được cấu hình. Vui lòng liên hệ admin.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {providers.map((p) => (
                  <Button
                    key={p.key}
                    type="button"
                    variant="outline"
                    onClick={() => handlePay(p.key)}
                    disabled={Boolean(payingProvider)}
                    className="h-12 justify-center border-slate-300 font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                  >
                    {payingProvider === p.key ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="mr-2 h-4 w-4" />
                    )}
                    {p.label}
                  </Button>
                ))}
              </div>
            )}
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowProviderPicker(false)}
                disabled={Boolean(payingProvider)}
                className="text-slate-600"
              >
                Quay lại
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            {needsFeePayment && (
              <Button
                type="button"
                onClick={openProviderPicker}
                className="h-10 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 sm:mr-auto"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Thanh toán phí nhận lớp {formatPrice(feeAmount)}
              </Button>
            )}
            {canComplete &&
              (classItem.completedByTutor ? (
                <span className="text-sm font-medium text-amber-600 sm:mr-auto">
                  Bạn đã xác nhận hoàn thành — đang chờ người đăng xác nhận.
                </span>
              ) : (
                <Button
                  type="button"
                  onClick={handleComplete}
                  disabled={completing}
                  title={earlyEndRequested ? undefined : completionRequirementHint(classItem)}
                  className="h-10 rounded-lg bg-violet-600 text-white hover:bg-violet-700 sm:mr-auto"
                >
                  {completing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  )}
                  {earlyEndRequested ? "Xác nhận kết thúc sớm" : "Xác nhận hoàn thành"}
                </Button>
              ))}
            {(isUnlocked || classCompleted) && classItem.id && (
              <Button
                type="button"
                onClick={() => setShowAttendance(true)}
                className="h-10 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <ClipboardCheck className="mr-2 h-4 w-4" />
                Điểm danh lớp học
              </Button>
            )}
            {canCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCancelForm(true)}
                className="h-10 rounded-lg border-rose-200 text-rose-600 hover:bg-rose-50"
              >
                <Ban className="mr-2 h-4 w-4" />
                Hủy đơn
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-10 rounded-lg border-slate-300 text-slate-700"
            >
              Đóng
            </Button>
          </div>
        )}
      </div>
    </Modal>

    <ClassAttendanceDialog
      open={showAttendance}
      classId={classItem?.id}
      onClose={() => setShowAttendance(false)}
    />
  </>
  );
};

export default MyClassDetailDialog;
