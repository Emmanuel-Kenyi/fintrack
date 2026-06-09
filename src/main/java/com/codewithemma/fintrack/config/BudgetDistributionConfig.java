package com.codewithemma.fintrack.config;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

public class BudgetDistributionConfig {

    // Must add up to 100
    public static final Map<String, BigDecimal> PERCENTAGES = new LinkedHashMap<>();

    static {
        PERCENTAGES.put("Food",          new BigDecimal("30"));
        PERCENTAGES.put("Transport",     new BigDecimal("15"));
        PERCENTAGES.put("Housing",       new BigDecimal("25"));
        PERCENTAGES.put("Health",        new BigDecimal("10"));
        PERCENTAGES.put("Entertainment", new BigDecimal("10"));
        PERCENTAGES.put("Utilities",     new BigDecimal("5"));
        PERCENTAGES.put("Other",         new BigDecimal("5"));
    }
}