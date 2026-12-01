import {
  AlertCircle, BadgeCheck, Bell, BookOpen, CalendarDays, CheckCircle2,
  CircleDollarSign, Clock3, GraduationCap, Mail, Phone, Search, Server,
  UserRound, Users,
} from 'lucide-react'

const money = (value) => `${new Intl.NumberFormat('vi-VN').format(value || 0)} ₫`
const date = (value) => value ? new Intl.DateTimeFormat('vi-VN').format(new Date(value)) : '—'
const label = (value, fallback = '—') => value || fallback
const gender = { male: 'Nam', female: 'Nữ', other: 'Khác' }
const studentStatus = { studying: 'Đang học', reserved: 'Bảo lưu', graduated: 'Đã tốt nghiệp', suspended: 'Tạm dừng' }
const feeStatus = { unpaid: 'Chưa thanh toán', partial: 'Thanh toán một phần', paid: 'Đã thanh toán', overdue: 'Quá hạn' }
const paymentStatus = { pending: 'Đang xử lý', completed: 'Hoàn tất', failed: 'Thất bại' }
const methods = { cash: 'Tiền mặt', bank_transfer: 'Chuyển khoản', online: 'Trực tuyến' }

function StatusBadge({ value, type = 'fee' }) {
  const names = type === 'student' ? studentStatus : type === 'payment' ? paymentStatus : feeStatus
  const tone = value === 'paid' || value === 'completed' || value === 'studying' ? 'success' : value === 'overdue' || value === 'failed' ? 'danger' : 'warning'
  return <span className={`status-badge ${tone}`}><span className="status-dot" />{names[value] || label(value)}</span>
}

function SearchPanel({ value, onChange, onSearch, loading }) {
  return <section className="search-panel"><div><p className="eyebrow">TRA CỨU HỒ SƠ</p><h1>Xin chào, bạn <span>👋</span></h1><p className="muted">Nhập mã sinh viên để xem thông tin học tập và tài chính.</p></div><form className="search-form" onSubmit={onSearch}><div className="search-input"><Search size={19} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Ví dụ: B24DCC001" aria-label="Mã sinh viên" /><button type="submit" disabled={loading}>{loading ? 'Đang tìm...' : 'Tra cứu'}</button></div><small>Hỗ trợ mã sinh viên từ 6–15 ký tự chữ và số</small></form></section>
}

function StudentCard({ student }) {
  return <section className="card student-card"><div className="section-heading"><div><p className="eyebrow">HỒ SƠ SINH VIÊN</p><h2>Thông tin cá nhân</h2></div><StatusBadge value={student.status} type="student" /></div><div className="student-identity"><div className="student-avatar">{student.fullName?.split(' ').slice(-2).map((part) => part[0]).join('')}</div><div><h3>{label(student.fullName)}</h3><p><span className="id-chip">{label(student.studentId)}</span></p></div></div><div className="detail-grid"><Detail icon={CalendarDays} name="Ngày sinh" value={date(student.dateOfBirth)} /><Detail icon={UserRound} name="Giới tính" value={gender[student.gender] || student.gender} /><Detail icon={Mail} name="Email" value={label(student.email)} /><Detail icon={Phone} name="Số điện thoại" value={label(student.phone)} /><Detail icon={BookOpen} name="Khoa" value={student.departmentId?.departmentName || student.departmentId?.departmentCode} /><Detail icon={GraduationCap} name="Ngành học" value={student.majorId?.majorName || student.majorId?.majorCode} /><Detail icon={Users} name="Lớp" value={student.classId?.className || student.classId?.classCode} /></div></section>
}

function Detail({ icon: Icon, name, value }) { return <div className="detail"><Icon size={16} /><div><small>{name}</small><strong>{value}</strong></div></div> }

function FinanceCard({ tuition, warning }) {
  if (warning) return <section className="card finance-card"><div className="section-heading"><div><p className="eyebrow">TÀI CHÍNH</p><h2>Thông tin học phí</h2></div><CircleDollarSign size={22} /></div><div className="service-warning"><Server size={24} /><div><strong>{warning.includes('not found') ? 'Chưa có thông tin học phí' : 'Dịch vụ tài chính tạm thời không khả dụng'}</strong><p>{warning.includes('not found') ? 'Sinh viên này chưa phát sinh khoản thu trong hệ thống.' : 'Thông tin sinh viên vẫn được hiển thị. Vui lòng thử lại sau.'}</p></div></div></section>
  if (!tuition) return <section className="card finance-card"><div className="empty-state"><CircleDollarSign size={32} /><h3>Chưa có thông tin học phí</h3><p>Không có dữ liệu tài chính cho sinh viên này.</p></div></section>
  const summary = tuition.summary || {}; const remaining = summary.remainingAmount ?? Math.max(0, (summary.totalAmount || 0) - (summary.paidAmount || 0)); const percent = summary.totalAmount ? Math.min(100, (summary.paidAmount / summary.totalAmount) * 100) : 0
  return <section className="card finance-card"><div className="section-heading"><div><p className="eyebrow">TÀI CHÍNH</p><h2>Tình hình học phí</h2></div><span className="period">{tuition.studentId}</span></div><div className="money-grid"><MoneyStat label="Tổng học phí" value={summary.totalAmount} icon={CircleDollarSign} /><MoneyStat label="Đã thanh toán" value={summary.paidAmount} icon={CheckCircle2} tone="green" /><MoneyStat label="Còn nợ" value={remaining} icon={Clock3} tone="orange" /></div><div className="progress-wrap"><div><span>Tiến độ thanh toán</span><strong>{Math.round(percent)}%</strong></div><div className="progress"><span style={{ width: `${percent}%` }} /></div></div><div className="table-block"><div className="table-title"><h3>Các khoản phải nộp</h3><span>{tuition.tuitionFees?.length || 0} khoản</span></div><div className="table-scroll"><table><thead><tr><th>Học kỳ / Loại phí</th><th>Hạn thanh toán</th><th>Số tiền</th><th>Trạng thái</th></tr></thead><tbody>{(tuition.tuitionFees || []).map((fee) => <tr key={fee._id}><td><strong>{fee.academicTermId?.termName || fee.academicTermId?.termCode || '—'}</strong><small>{fee.feeTypeId?.feeTypeName || fee.feeTypeId?.feeTypeCode || '—'}</small></td><td>{date(fee.dueDate)}</td><td><strong>{money(fee.totalAmount)}</strong></td><td><StatusBadge value={fee.status} /></td></tr>)}</tbody></table></div></div><div className="table-block payments"><div className="table-title"><h3>Lịch sử thanh toán</h3><span>{tuition.payments?.length || 0} giao dịch</span></div><div className="table-scroll"><table><thead><tr><th>Mã giao dịch</th><th>Ngày thanh toán</th><th>Phương thức</th><th>Số tiền</th><th>Trạng thái</th></tr></thead><tbody>{(tuition.payments || []).map((payment) => <tr key={payment._id}><td><strong>{label(payment.transactionCode)}</strong></td><td>{date(payment.paymentDate)}</td><td>{methods[payment.paymentMethod] || payment.paymentMethod}</td><td><strong>{money(payment.amount)}</strong></td><td><StatusBadge value={payment.status} type="payment" /></td></tr>)}</tbody></table></div></div></section>
}

function MoneyStat({ label: title, value, icon: Icon, tone = 'blue' }) { return <div className={`money-stat ${tone}`}><Icon size={18} /><small>{title}</small><strong>{money(value)}</strong></div> }

export default function PortalDashboard({ portal, query, setQuery, onSearch, loading, error }) {
  const student = portal?.data?.student; const tuition = portal?.data?.tuition
  return <div className="app-shell"><div className="main-area"><header className="topbar"><div className="brand-inline"><div className="brand-mark"><GraduationCap size={20} /></div><div><strong>Edu<span>Core</span></strong><small>ACADEMIC PORTAL</small></div></div><div className="topbar-title"><span className="topbar-kicker">EDUCORE / PORTAL</span><strong>Tra cứu thông tin sinh viên</strong></div><div className="topbar-actions"><button className="icon-button"><Bell size={18} /><i /></button><div className="topbar-user"><div className="avatar">QT</div><span>Phòng đào tạo</span></div></div></header><main><SearchPanel value={query} onChange={setQuery} onSearch={onSearch} loading={loading} />{error && <div className="alert error"><AlertCircle size={19} /><span>{error}</span></div>}{loading && <div className="loading-state"><div className="spinner" /><strong>Đang tải dữ liệu hồ sơ...</strong></div>}{student && !loading && <><div className="result-banner"><div><BadgeCheck size={20} /><span>Đã tìm thấy hồ sơ <strong>{student.studentId}</strong></span></div><span>Cập nhật trực tiếp từ hệ thống</span></div><div className="content-grid"><StudentCard student={student} /><FinanceCard tuition={tuition} warning={portal.warning} /></div></>} {!student && !loading && !error && <div className="welcome-state"><div className="welcome-icon"><Search size={28} /></div><h2>Bắt đầu tra cứu hồ sơ</h2><p>Nhập mã sinh viên ở phía trên để xem thông tin chi tiết.</p></div>}</main><footer><span>© 2026 EduCore Academic Portal</span><span>Hệ thống quản lý đào tạo</span></footer></div></div>
}
