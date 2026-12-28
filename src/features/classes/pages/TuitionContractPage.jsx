import ContractTemplatePage from "./ContractTemplatePage";

const LINE = "............................................................";

// Mốc 25% và cách hoàn cọc phải khớp BE (constants/payment.js: CLASS_FEE_RATE, DEPOSIT_REFUND_THRESHOLD).
const CONTRACT_HTML = `
<h1>Hợp đồng dịch vụ gia sư ba bên</h1>
<p style="text-align:center">(Quy định về tiền cọc và thanh toán học phí)</p>
<p>Căn cứ Bộ luật Dân sự năm 2015 và nhu cầu, khả năng của các bên.</p>
<p>Hôm nay, ngày ........ tháng ........ năm ........, chúng tôi gồm:</p>

<h2>Bên A: Trung tâm Gia sư WebTutorCenter</h2>
<p>Người đại diện: ${LINE}</p>
<p>Địa chỉ: {{address}}</p>
<p>Điện thoại: {{hotlineList}} – Email: {{email}}</p>

<h2>Bên B: Gia sư</h2>
<p>Họ và tên: ${LINE}</p>
<p>Số CCCD: ........................ Điện thoại: ........................</p>
<p>Địa chỉ: ${LINE}</p>

<h2>Bên C: Học viên / Phụ huynh học viên</h2>
<p>Họ và tên: ${LINE}</p>
<p>Số CCCD: ........................ Điện thoại: ........................</p>
<p>Địa chỉ: ${LINE}</p>
<p>Trường hợp học viên chưa đủ 18 tuổi, cha, mẹ hoặc người giám hộ là người ký và chịu trách nhiệm thanh toán.</p>

<h2>Điều 1. Nội dung hợp đồng</h2>
<p>Bên A giới thiệu Bên B dạy kèm cho Bên C theo thông tin sau:</p>
<ul>
  <li>Mã lớp: {{classCode}} – Môn học: ........................</li>
  <li>Ngày bắt đầu: ........................ – Địa điểm học: ........................</li>
  <li>Số buổi mỗi tuần: ............ – Thời lượng mỗi buổi: ............ phút</li>
  <li>Học phí mỗi buổi: ........................ đồng – Học phí tháng đầu: ........................ đồng</li>
</ul>

<h2>Điều 2. Cách tính số buổi học</h2>
<ol>
  <li>Tháng đầu tiên gồm số buổi mỗi tuần nhân với 4 tuần, tính từ ngày bắt đầu lớp.</li>
  <li>Một buổi được tính là đã học khi được ghi nhận hợp lệ trên hệ thống điểm danh của Bên A: Bên B gửi điểm danh đầu và cuối buổi, Bên C xác nhận.</li>
  <li>Số buổi hợp lệ trên hệ thống là căn cứ để tính học phí và tiền cọc. Bên nào không đồng ý với kết quả điểm danh thì gửi yêu cầu để Bên A kiểm tra và kết luận.</li>
</ol>

<h2>Điều 3. Tiền cọc nhận lớp</h2>
<ol>
  <li>Bên B nộp cho Bên A tiền cọc (phí nhận lớp) bằng 25% học phí tháng đầu tiên, sau khi được duyệt nhận lớp và trước khi nhận thông tin liên hệ của Bên C.</li>
  <li>Nếu lớp dừng khi Bên C học chưa đủ 25% số buổi của tháng đầu tiên, Bên A hoàn lại cho Bên B toàn bộ số tiền cọc Bên B đã thực nộp.</li>
  <li>Nếu Bên C đã học từ 25% số buổi của tháng đầu tiên trở lên, tiền cọc trở thành phí dịch vụ của Bên A và không được hoàn lại.</li>
  <li>Bên A hoàn tiền trong vòng ........ ngày làm việc kể từ ngày duyệt cho lớp dừng.</li>
  <li>Bên A có quyền từ chối hoàn cọc nếu Bên B cung cấp thông tin sai sự thật hoặc thỏa thuận riêng với Bên C để tránh nghĩa vụ trong hợp đồng này.</li>
</ol>

<h2>Điều 4. Thanh toán học phí</h2>
<ol>
  <li>Bên C thanh toán học phí trực tiếp cho Bên B, bằng tiền mặt hoặc chuyển khoản, chậm nhất ........ ngày sau khi kết thúc mỗi tháng học.</li>
  <li>Học phí phải trả bằng số buổi đã học hợp lệ nhân với học phí mỗi buổi.</li>
  <li>Nếu lớp dừng khi đã học từ 25% số buổi của tháng đầu tiên trở lên, Bên C phải thanh toán đủ học phí cho Bên B theo số buổi đã học, trong vòng ........ ngày kể từ ngày dừng lớp.</li>
  <li>Nếu lớp dừng khi học chưa đủ 25% số buổi của tháng đầu tiên, các buổi đã học được xem là học thử và Bên C không phải trả học phí, trừ khi Bên B và Bên C có thỏa thuận khác bằng văn bản.</li>
  <li>Việc thay đổi học phí hoặc số buổi học phải được Bên B và Bên C đồng ý và báo cho Bên A.</li>
</ol>

<h2>Điều 5. Kết thúc lớp trước thời hạn</h2>
<ol>
  <li>Bên B hoặc Bên C có thể kết thúc lớp trước thời hạn nhưng phải nêu rõ lý do và báo cho bên còn lại cùng Bên A.</li>
  <li>Khi kết thúc sớm, các bên đối chiếu số buổi đã học và thực hiện nghĩa vụ theo Điều 3 và Điều 4.</li>
  <li>Nếu một bên không xác nhận việc kết thúc, bên còn lại liên hệ Bên A để được giải quyết.</li>
</ol>

<h2>Điều 6. Quyền và nghĩa vụ của các bên</h2>
<h3>Bên A</h3>
<ul>
  <li>Cung cấp thông tin lớp và thông tin gia sư chính xác theo dữ liệu đã được duyệt.</li>
  <li>Hoàn tiền cọc đúng quy định, bảo mật thông tin cá nhân và hỗ trợ giải quyết tranh chấp.</li>
</ul>
<h3>Bên B</h3>
<ul>
  <li>Dạy đúng lịch, đúng nội dung đã thỏa thuận và điểm danh đầy đủ từng buổi.</li>
  <li>Báo trước cho Bên C khi nghỉ hoặc đổi lịch và sắp xếp dạy bù.</li>
</ul>
<h3>Bên C</h3>
<ul>
  <li>Tạo điều kiện học tập, xác nhận điểm danh trung thực và đúng hạn.</li>
  <li>Thanh toán học phí đầy đủ, đúng hạn theo Điều 4.</li>
</ul>

<h2>Điều 7. Giải quyết tranh chấp</h2>
<p>Các bên ưu tiên thương lượng, Bên A làm trung gian hòa giải dựa trên dữ liệu điểm danh và chứng từ thanh toán. Nếu không thỏa thuận được, tranh chấp được đưa ra Tòa án có thẩm quyền.</p>

<h2>Điều 8. Hiệu lực</h2>
<p>Hợp đồng có hiệu lực từ ngày ba bên ký và kết thúc khi các bên hoàn thành nghĩa vụ. Về tiền cọc và học phí, nếu hợp đồng giao (nhận) lớp có quy định khác thì áp dụng hợp đồng này. Hợp đồng được lập thành 03 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>

<p><strong>Đại diện Bên A</strong> (Ký và ghi rõ họ tên)</p>
<p><br></p>
<p><strong>Bên B</strong> (Ký và ghi rõ họ tên)</p>
<p><br></p>
<p><strong>Bên C</strong> (Ký và ghi rõ họ tên)</p>
`;

// Hợp đồng ba bên: tiền cọc của gia sư và học phí của học viên.
const TuitionContractPage = () => (
  <ContractTemplatePage title="Hợp đồng ba bên: trung tâm – gia sư – học viên" html={CONTRACT_HTML} />
);

export default TuitionContractPage;
