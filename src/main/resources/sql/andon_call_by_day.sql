SELECT
  CONCAT(CAST(SUBSTRING(d.sort_date, 6, 2) AS UNSIGNED), '/',
         CAST(SUBSTRING(d.sort_date, 9, 2) AS UNSIGNED)) AS call_date,
  d.sort_date,
  k.issue,
  IFNULL(c.calls, 0) AS calls
FROM (
  SELECT DISTINCT LEFT(warn_begin_time, 10) AS sort_date
  FROM ziiandonx_v2_history.ziiandonx_h_device_warn
  WHERE warn_begin_time >= CONCAT(LEFT(:start_date, 10), ' 00:00:00')
    AND warn_begin_time <= CONCAT(LEFT(:end_date, 10), ' 23:59:59.999')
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
    LEFT(warn_begin_time, 10) AS sort_date,
    CASE
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%工務%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%工务%' THEN 'Machine'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%水蜘蛛%' THEN 'Material'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%品保%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%质检%' THEN 'Quality'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%班%' THEN 'Leader'
      WHEN SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%技轉%' OR SUBSTRING_INDEX(warn_content, ',', -1) LIKE '%技转%' THEN 'Technical'
    END AS issue,
    COUNT(*) AS calls
  FROM ziiandonx_v2_history.ziiandonx_h_device_warn
  WHERE warn_begin_time >= CONCAT(LEFT(:start_date, 10), ' 00:00:00')
    AND warn_begin_time <= CONCAT(LEFT(:end_date, 10), ' 23:59:59.999')
    AND warn_content NOT LIKE '%正常'
    AND warn_end_time_ms - warn_begin_time_ms BETWEEN 5000 AND 3600000
  GROUP BY sort_date, issue
) c ON c.sort_date = d.sort_date AND c.issue = k.issue
ORDER BY d.sort_date, k.ord
