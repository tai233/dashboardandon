package com.chungjye.andon.repo;

import com.chungjye.andon.model.DateRange;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class TpmRepository {
    private final NamedParameterJdbcTemplate jdbc;
    private final SqlLoader sql;

    public TpmRepository(@Qualifier("tpmJdbc") NamedParameterJdbcTemplate jdbc, SqlLoader sql) {
        this.jdbc = jdbc;
        this.sql = sql;
    }

    public List<Map<String, Object>> locRepair(DateRange r) { return jdbc.queryForList(sql.load("LocRepair"), r.params()); }
    public List<Map<String, Object>> avgRepair()            { return jdbc.queryForList(sql.load("AvgRepair"), Map.of()); }
}
