SELECT
  SUBSTRING(warn_begin_time, 6, 2) AS call_month,
  ROUND(AVG(warn_end_time_ms - warn_begin_time_ms) / 60000, 1) AS `Response Time`
FROM ziiandonx_v2_history.ziiandonx_h_device_warn
WHERE warn_content NOT LIKE '%正常'
  AND warn_end_time_ms - warn_begin_time_ms BETWEEN 5000 AND 3600000
  AND warn_begin_time >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
GROUP BY LEFT(warn_begin_time, 7), SUBSTRING(warn_begin_time, 6, 2)
ORDER BY LEFT(warn_begin_time, 7);
