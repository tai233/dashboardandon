SELECT
  d.hour_num,
  CONCAT(d.hour_num, 'H') AS call_hour,
  k.issue,
  IFNULL(c.calls, 0) AS calls
FROM (
  SELECT DISTINCT CAST(SUBSTRING(warn_begin_time, 12, 2) AS UNSIGNED) AS hour_num
  FROM ziiandonx_v2_history.ziiandonx_h_device_warn
  WHERE warn_begin_time >= CONCAT(:start_date, ' 00:00:00')
    AND warn_begin_time <= CONCAT(:end_date, ' 23:59:59.999')
    AND warn_content NOT LIKE '%正常'
    AND warn_end_time_ms - warn_begin_time_ms BETWEEN 5000 AND 3600000
) d
CROSS JOIN (
  SELECT 'Leader' AS issue, 1 AS ord
  UNION ALL SELECT 'Machine', 2
  UNION ALL SELECT 'Material', 3
  UNION ALL SELECT 'Quality', 4
  UNION ALL SELECT 'Technical', 5
) k
LEFT JOIN (
  SELECT
    CAST(SUBSTRING(warn_begin_time, 12, 2) AS UNSIGNED) AS hour_num,
    CASE
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%工務%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%工务%' THEN 'Machine'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%水蜘蛛%' THEN 'Material'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%品保%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%质检%' THEN 'Quality'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%班%' THEN 'Leader'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%技轉%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%技转%' THEN 'Technical'
    END AS issue,
    COUNT(*) AS calls
  FROM ziiandonx_v2_history.ziiandonx_h_device_warn
  WHERE warn_begin_time >= CONCAT(:start_date, ' 00:00:00')
    AND warn_begin_time <= CONCAT(:end_date, ' 23:59:59.999')
    AND warn_content NOT LIKE '%正常'
    AND warn_end_time_ms - warn_begin_time_ms BETWEEN 5000 AND 3600000
  GROUP BY hour_num, issue
) c ON c.hour_num = d.hour_num AND c.issue = k.issue
ORDER BY d.hour_num, k.ord
