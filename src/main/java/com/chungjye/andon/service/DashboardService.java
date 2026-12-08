package com.chungjye.andon.service;

import com.chungjye.andon.model.DateRange;
import com.chungjye.andon.repo.AndonRepository;
import com.chungjye.andon.repo.TpmRepository;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {
    private static final Logger log = LoggerFactory.getLogger(DashboardService.class);

    private final AndonRepository andon;
    private final TpmRepository tpm;
    private final ZoneId zone;
    private final int rangeDays;
    private final int refreshSeconds;

    public DashboardService(AndonRepository andon, TpmRepository tpm,
                            @Value("${dashboard.timezone:Asia/Ho_Chi_Minh}") String tz,
                            @Value("${dashboard.default-range-days:7}") int rangeDays,
                            @Value("${dashboard.refresh-seconds:60}") int refreshSeconds) {
        this.andon = andon;
        this.tpm = tpm;
        this.zone = ZoneId.of(tz);
        this.rangeDays = rangeDays;
        this.refreshSeconds = refreshSeconds;
    }

    public Map<String, Object> build(LocalDate start, LocalDate end) {
        LocalDate today = LocalDate.now(zone);
        if (end == null) end = today;
        if (start == null) start = today.minusDays(rangeDays);
        if (start.isAfter(end)) throw new IllegalArgumentException("start must be on or before end");

        DateRange r = new DateRange(start.toString(), end.toString());
        Map<String, String> errors = new LinkedHashMap<>();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("start", r.start());
        out.put("end", r.end());
        out.put("refreshSeconds", refreshSeconds);

        out.put("callByDay",    safe(errors, "callByDay",    () -> andon.callByDay(r)));
        out.put("callByDept",   safe(errors, "callByDept",   () -> andon.callByDept(r)));
        out.put("responseTime", safe(errors, "responseTime", () -> andon.responseTime(r)));
        out.put("callByTime",   safe(errors, "callByTime",   () -> andon.callByTime(r)));

        List<Map<String, Object>> pie = new ArrayList<>();
        pie.addAll(safe(errors, "repairVsResponse", () -> tpm.locRepair(r)));
        pie.addAll(safe(errors, "repairVsResponse", () -> andon.locResponse(r)));
        out.put("repairVsResponse", pie);

        List<Map<String, Object>> resp = safe(errors, "avgMonthly", andon::avgResponse);
        List<Map<String, Object>> rep = safe(errors, "avgMonthly", tpm::avgRepair);
        out.put("avgMonthly", mergeMonths(resp, rep, YearMonth.from(today)));

        out.put("errors", errors);
        return out;
    }

    private List<Map<String, Object>> safe(Map<String, String> errors, String key,
                                           Supplier<List<Map<String, Object>>> query) {
        try {
            return query.get();
        } catch (Exception e) {
            log.error("Query failed [{}]: {}", key, e.toString());
            errors.merge(key, rootMessage(e), (a, b) -> a + " | " + b);
            return List.of();
        }
    }

    private static String rootMessage(Throwable t) {
        while (t.getCause() != null && t.getCause() != t) t = t.getCause();
        String m = String.valueOf(t.getMessage());
        return m.length() > 300 ? m.substring(0, 300) : m;
    }

    private static Map<String, Double> byMonth(List<Map<String, Object>> rows, String valueCol) {
        Map<String, Double> m = new LinkedHashMap<>();
        for (Map<String, Object> row : rows) {
            Object mo = row.get("call_month");
            Object v = row.get(valueCol);
            if (mo == null || !(v instanceof Number n)) continue;
            m.put(String.format("%02d", Integer.parseInt(mo.toString().trim())), n.doubleValue());
        }
        return m;
    }

    private static Map<String, Object> mergeMonths(List<Map<String, Object>> resp,
                                                   List<Map<String, Object>> rep, YearMonth now) {
        Map<String, Double> rs = byMonth(resp, "Response Time");
        Map<String, Double> rp = byMonth(rep, "Repair Time");
        List<String> months = new ArrayList<>();
        List<Double> response = new ArrayList<>();
        List<Double> repair = new ArrayList<>();
        for (int i = 11; i >= 0; i--) {
            String mm = String.format("%02d", now.minusMonths(i).getMonthValue());
            if (rs.containsKey(mm) || rp.containsKey(mm)) {
                months.add(mm);
                response.add(rs.get(mm));
                repair.add(rp.get(mm));
            }
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("months", months);
        out.put("response", response);
        out.put("repair", repair);
        return out;
    }
}
