package com.chungjye.andon.model;

import java.util.Map;

public record DateRange(String start, String end) {
    public Map<String, Object> params() {
        return Map.of("start_date", start, "end_date", end);
    }
}
