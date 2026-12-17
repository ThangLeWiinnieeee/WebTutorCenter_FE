import ConfirmDeleteModal from "@/components/shared/ConfirmDeleteModal";

// Modal xác nhận xóa mềm một bài đăng lớp.
const ClassDeleteModal = ({ classItem, onClose, onConfirm, loading }) => (
  <ConfirmDeleteModal
    open={Boolean(classItem)}
    title="Xóa bài đăng"
    description={
      <>
        Bài đăng và <span className="font-semibold text-slate-800">{classItem?.applicationsCount || 0}</span>{" "}
        đơn nhận lớp liên quan sẽ được chuyển vào <strong>thùng rác</strong>, có thể khôi phục. Người đăng và
        gia sư liên quan sẽ nhận thông báo.
        {classItem?.status === "matched" && (
          <span className="mt-2 block font-semibold text-rose-600">
            Lớp đang có gia sư. Sau khi xóa, cả hai bên không vào được lớp và không điểm danh được nữa.
          </span>
        )}
      </>
    }
    confirmLabel="Xóa bài đăng"
    onClose={onClose}
    onConfirm={onConfirm}
    loading={loading}
  >
    <p className="text-sm font-semibold text-slate-800">
      #{classItem?.classCode} · {classItem?.subject}
    </p>
    <p className="mt-1 truncate text-xs text-slate-500">{classItem?.summary}</p>
  </ConfirmDeleteModal>
);

export default ClassDeleteModal;
