package com.chungjye.andon.repo;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;

@Component
public class SqlLoader {
    private final Map<String, String> cache = new ConcurrentHashMap<>();

    public String load(String name) {
        return cache.computeIfAbsent(name, n -> {
            try (InputStream in = new ClassPathResource("sql/" + n + ".sql").getInputStream()) {
                String sql = StreamUtils.copyToString(in, StandardCharsets.UTF_8).trim();
                return sql.replaceAll(";\\s*$", "");
            } catch (IOException e) {
                throw new UncheckedIOException("Cannot read sql/" + n + ".sql", e);
            }
        });
    }
}
