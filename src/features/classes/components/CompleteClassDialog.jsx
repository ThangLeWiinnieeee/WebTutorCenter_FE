import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import Modal from "@/components/shared/Modal";
import { TUITION_CONTRACT_ROUTE } from "@/features/classes/constants";
import { completeClassThunk } from "@/features/classes/store/classThunks";
import { formatPrice, requiredSessionCount } from "@/features/classes/utils/classFormatters";

const REASON_MIN = 5;
const REASON_MAX = 200;

// Học viên xác nhận kết thúc lớp: xem số buổi đã học, nghĩa vụ học phí; chưa đủ buổi thì phải nêu lý do.
const CompleteClassDialog = ({ classItem, onClose, onCompleted }) => {
  const dispatch = useDispatch();
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const learned = classItem.validSessionCount || 0;
  const required = requiredSessionCount(classItem);
  const isEarlyEnd = learned < required;
  // Mốc 25% khớp BE (constants/payment.js: DEPOSIT_REFUND_THRESHOLD) và Điều 4 hợp đồng.
  const owesTuition = learned > required * 0.25;
  const tuition = Math.round((classItem.finalFeePerMonth / required) * learned);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    const result = await dispatch(
      completeClassThunk({ id: classItem.id, reason: isEarlyEnd ? reason.trim() : undefined }),
    );
    setSubmitting(false);
    if (!result.error) onCompleted();
  };

  return (
    <Modal onClose={onClose} labelledBy="complete-class-title" panelClassName="rounded-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 id="complete-class-title" className="text-lg font-bold text-slate-900">
          {isEarlyEnd ? "Kết thúc lớp sớm?" : "Xác nhận hoàn thành lớp?"}
        </h3>
        <p className="text-sm text-slate-700">
          Lớp {classItem.classCode} đã học{" "}
          <span className="font-semibold">
            {Math.min(learned, required)}/{required} buổi
          </span>{" "}
          của tháng đầu tiên.
        </p>

        {isEarlyEnd && (
          <>
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {owesTuition ? (
                <>
                  Đã học quá 25% số buổi của tháng đầu tiên nên bạn cần thanh toán cho gia sư học phí {learned}{" "}
                  buổi đã học, tạm tính <span className="font-semibold">{formatPrice(tuition)}</span>.
                </>
              ) : (
                "Mới học không quá 25% số buổi của tháng đầu tiên nên bạn không phải trả học phí các buổi đã học."
              )}{" "}
              <Link to={TUITION_CONTRACT_ROUTE} target="_blank" className="font-semibold underline">
                Xem hợp đồng (Điều 4)
              </Link>
            </p>
            <div>
              <label htmlFor="early-end-reason" className="text-sm font-medium text-slate-700">
                {owesTuition ? "Lý do kết thúc sớm" : "Lý do nghỉ"}
              </label>
              <textarea
                id="early-end-reason"
                rows={3}
                required
                maxLength={REASON_MAX}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={`Ít nhất ${REASON_MIN} ký tự`}
                className="mt-1 w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:border-slate-400 focus-visible:outline-none"
              />
            </div>
          </>
        )}

        <p className="text-sm text-slate-500">
          Lớp chỉ kết thúc khi gia sư cũng xác nhận. Nếu gia sư không xác nhận, bạn hãy liên hệ admin.
        </p>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="h-10 rounded-lg border-slate-300 text-slate-700"
          >
            Quay lại
          </Button>
          <Button
            type="submit"
            disabled={submitting || (isEarlyEnd && reason.trim().length < REASON_MIN)}
            className="h-10 rounded-lg bg-violet-600 text-white hover:bg-violet-700"
          >
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEarlyEnd ? "Gửi yêu cầu kết thúc" : "Xác nhận hoàn thành"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CompleteClassDialog;
