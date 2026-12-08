package com.chungjye.andon.web;

import com.chungjye.andon.service.DashboardService;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(@RequestParam(required = false) String start,
                                         @RequestParam(required = false) String end) {
        try {
            return service.build(parse(start), parse(end));
        } catch (DateTimeParseException | IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid date range (use yyyy-MM-dd)");
        }
    }

    private static LocalDate parse(String s) {
        return (s == null || s.isBlank()) ? null : LocalDate.parse(s.trim());
    }
}
