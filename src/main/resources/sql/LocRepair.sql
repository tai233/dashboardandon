SELECT
  'Repair' AS type,
  ROUND(SUM(repair_minutes), 1) AS total_minutes
FROM (
  SELECT DISTINCT
    固定資產編號, 通報維修時間, 工務到場時間, 完成時間,
    DATEDIFF(SECOND, ISNULL(工務到場時間, 通報維修時間), 完成時間) / 60.0 AS repair_minutes
  FROM dbo.VW_RepaireData
  WHERE 完成時間 IS NOT NULL
    AND 通報維修時間 >= :start_date
    AND 通報維修時間 <  DATEADD(DAY, 1, :end_date)
) t;
