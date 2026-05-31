package com.codewithemma.fintrack.model;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class BudgetSummary {

    private final String category;
    private final BigDecimal limitAmount;
    private final BigDecimal spent;
    private final BigDecimal remaining;
    private final double percentage;
    private final String status;

    public BudgetSummary(String category, BigDecimal limitAmount, BigDecimal spent) {
        this.category = category;
        this.limitAmount = limitAmount != null ? limitAmount : BigDecimal.ZERO;
        this.spent = spent != null ? spent : BigDecimal.ZERO;
        this.remaining = this.limitAmount.subtract(this.spent);

        if (this.limitAmount.compareTo(BigDecimal.ZERO) > 0) {
            this.percentage = this.spent
                    .multiply(BigDecimal.valueOf(100))
                    .divide(this.limitAmount, 2, RoundingMode.HALF_UP)
                    .doubleValue();
        } else {
            this.percentage = 0;
        }

        if (this.spent.compareTo(this.limitAmount) > 0) {
            this.status = "over";
        } else if (this.percentage >= 80) {
            this.status = "warning";
        } else {
            this.status = "ok";
        }
    }

    public String getCategory() {
        return category;
    }

    public BigDecimal getLimitAmount() {
        return limitAmount;
    }

    public BigDecimal getSpent() {
        return spent;
    }

    public BigDecimal getRemaining() {
        return remaining;
    }

    public double getPercentage() {
        return percentage;
    }

    public String getStatus() {
        return status;
    }
}