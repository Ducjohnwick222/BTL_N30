import axios from 'axios'

const portalApi = axios.create({
  baseURL: import.meta.env.VITE_PORTAL_API_URL || 'http://localhost:3000/api/portal',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

export async function getStudentPortal(studentId) {
  const response = await portalApi.get(`/students/${encodeURIComponent(studentId)}`)
  return response.data
}

export function getApiErrorMessage(error) {
  if (!error.response) return 'Không thể kết nối Portal Backend. Vui lòng kiểm tra các dịch vụ đang chạy.'
  const { status, data } = error.response
  if (status === 400) return data?.message || 'Mã sinh viên không đúng định dạng.'
  if (status === 404) return 'Không tìm thấy sinh viên với mã này.'
  if (status === 503) return 'Dịch vụ học vụ tạm thời không khả dụng.'
  return data?.message || 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.'
}
