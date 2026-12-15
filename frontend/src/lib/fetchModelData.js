// Dùng chung cách gửi JSON, đọc kết quả và lấy thông báo lỗi từ Express.
export default async function fetchModel(url, options = {}) {
  const headers = options.body instanceof FormData
    ? options.headers
    : { 'Content-Type': 'application/json', ...options.headers };
  const response = await fetch(url, { ...options, headers, credentials: 'same-origin' });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'Yêu cầu không thành công.');
    error.status = response.status;
    throw error;
  }
  return data;
}
