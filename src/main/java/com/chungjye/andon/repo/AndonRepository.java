package com.chungjye.andon.repo;

import com.chungjye.andon.model.DateRange;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AndonRepository {
    private final NamedParameterJdbcTemplate jdbc;
    private final SqlLoader sql;

    public AndonRepository(@Qualifier("andongJdbc") NamedParameterJdbcTemplate jdbc, SqlLoader sql) {
        this.jdbc = jdbc;
        this.sql = sql;
    }

    public List<Map<String, Object>> callByDay(DateRange r)    { return jdbc.queryForList(sql.load("andon_call_by_day"), r.params()); }
    public List<Map<String, Object>> callByTime(DateRange r)   { return jdbc.queryForList(sql.load("andon_call_by_time"), r.params()); }
    public List<Map<String, Object>> callByDept(DateRange r)   { return jdbc.queryForList(sql.load("andon_call"), r.params()); }
    public List<Map<String, Object>> responseTime(DateRange r) { return jdbc.queryForList(sql.load("andon_response_time"), r.params()); }
    public List<Map<String, Object>> locResponse(DateRange r)  { return jdbc.queryForList(sql.load("LocResponse"), r.params()); }
    public List<Map<String, Object>> avgResponse()             { return jdbc.queryForList(sql.load("AVGResponse"), Map.of()); }
}
