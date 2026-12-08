SELECT
  'Response' AS type,
  ROUND(SUM(warn_end_time_ms - warn_begin_time_ms) / 60000, 1) AS total_minutes
FROM ziiandonx_v2_history.ziiandonx_h_device_warn
WHERE warn_content NOT LIKE '%正常'
  AND warn_end_time_ms - warn_begin_time_ms BETWEEN 5000 AND 3600000
  AND warn_begin_time >= :start_date
  AND warn_begin_time <  DATE_ADD(:end_date, INTERVAL 1 DAY);
