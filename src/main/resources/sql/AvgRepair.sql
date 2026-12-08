SELECT
  RIGHT(ym, 2) AS call_month,
  ROUND(AVG(repair_minutes), 2) AS [Repair Time]
FROM (
  SELECT DISTINCT
    固定資產編號,
    通報維修時間,
    工務到場時間,
    完成時間,
    CONVERT(varchar(7), 通報維修時間, 120) AS ym,
    DATEDIFF(SECOND, ISNULL(工務到場時間, 通報維修時間), 完成時間) / 60.0 AS repair_minutes
  FROM dbo.VW_RepaireData
  WHERE 完成時間 IS NOT NULL
    AND 通報維修時間 >= DATEADD(MONTH, -11, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
) t
GROUP BY ym
ORDER BY ym;
