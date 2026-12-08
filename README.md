# ANDON CALL CHUNGJYE – dashboard (Spring Boot, không dùng FineReport)

Lấy dữ liệu trực tiếp từ 2 DB:
- `andong`: MySQL `192.168.80.19:3306` (bảng `ziiandonx_v2_history.ziiandonx_h_device_warn`)
- `Tpm`: SQL Server `192.168.80.11:1433`, DB `JWOfficial_TPM` (view `dbo.VW_RepaireData`)

Các câu SQL nằm ở `src/main/resources/sql/*.sql` (trích từ file `andoncall_day_time_v1.frm`, tên file = tên dataset).

## Chạy trong IntelliJ
1. Mở thư mục này bằng IntelliJ (Open → chọn `pom.xml`), JDK 17.
2. Run → Edit Configurations → class `AndonDashboardApplication` → **Environment variables**:
   `ANDONG_PASS=...;TPM_PASS=...` (nếu đổi user: thêm `ANDONG_USER`, `TPM_USER`).
3. Chạy rồi mở `http://localhost:8082`.

Host/port/DB, cổng web (8082), số ngày mặc định, thời gian tự làm mới: sửa trong `src/main/resources/application.yml`.

## Chạy trên Orange Pi
```bash
mvn clean package            # ra target/dashboardandon.jar
scp target/dashboardandon.jar orangepi@192.168.82.129:/opt/dashboardandon/
```
`/etc/dashboardandon.env`:
```
ANDONG_PASS=...
TPM_PASS=...
```
`/etc/systemd/system/dashboardandon.service`:
```
[Unit]
Description=Andon Dashboard
After=network.target
[Service]
WorkingDirectory=/opt/dashboardandon
EnvironmentFile=/etc/dashboardandon.env
ExecStart=/usr/bin/java -Xmx256m -Dfile.encoding=UTF-8 -jar dashboardandon.jar
Restart=always
[Install]
WantedBy=multi-user.target
```
`sudo systemctl daemon-reload && sudo systemctl enable --now dashboardandon`
Tivi mở trình duyệt toàn màn hình: `http://192.168.82.129:8082`.

## Ghi chú
- Mặc định ngày bắt đầu = hôm nay − 7, kết thúc = hôm nay (giống FineReport); đổi ngày ngay trên trang.
- Nếu một DB không kết nối được, các biểu đồ của DB còn lại vẫn chạy; biểu đồ lỗi hiện nhãn "Data source unavailable" (rê chuột để xem lý do).
- SQL Server cũ + JDK 17 có thể báo lỗi TLS ("TLS10 is not accepted"): sửa trong `$JAVA_HOME/conf/security/java.security`, mục `jdk.tls.disabledAlgorithms`.
- Nếu Maven không tải được `org.webjars.npm:echarts`, tải `echarts.min.js` bỏ vào `static/` và đổi đường dẫn `<script>` trong `index.html`.

## Giao diện mới (v2)
- Chỉ thay `static/index.html`, `app.css`, `app.js`; backend Java và toàn bộ file `sql/*.sql` giữ nguyên.
- Bộ lọc nhanh: **Hôm nay / Hôm qua / 7 ngày / 30 ngày** hoặc chọn ngày tuỳ ý. Ngày tính theo múi giờ `Asia/Ho_Chi_Minh`, qua 0h tự chuyển sang ngày mới.
- Mặc định mở lên là "7 ngày": đổi hằng `DEFAULT_PRESET` đầu `app.js` thành `'today'` nếu muốn mở lên là xem hôm nay.
- Tên bộ phận hiển thị tiếng Việt: sửa trong `LABEL` đầu `app.js`.
- Biểu đồ "12 tháng gần nhất" không phụ thuộc bộ lọc ngày (đúng như SQL gốc `AVGResponse` / `AvgRepair`).
- Ngôn ngữ: nút **VI / EN / 中文** ở đầu trang (nhớ lựa chọn trên trình duyệt). Chữ hiển thị nằm trong bảng `I18N` đầu `app.js`; tiếng Trung dùng chữ phồn thể, tên bộ phận theo từ khoá trong SQL (組長, 工務, 物料, 品保, 技轉).
