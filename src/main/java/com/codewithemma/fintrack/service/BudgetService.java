package com.codewithemma.fintrack.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.codewithemma.fintrack.Repository.BudgetRepository;
import com.codewithemma.fintrack.Repository.TransactionRepository;
import com.codewithemma.fintrack.config.BudgetDistributionConfig;
import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.BudgetSummary;
import com.codewithemma.fintrack.model.User;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<Budget> getAllBudgets(User user) {
        return budgetRepository.findByUser(user);
    }

    public Budget saveBudget(Budget budget, User user) {
        if (budget == null) throw new IllegalArgumentException("Budget cannot be null");
        budget.setUser(user);
        budgetRepository.findByCategoryAndUser(budget.getCategory(), user)
                .ifPresent(existing -> budget.setId(existing.getId()));
        return budgetRepository.save(budget);
    }

    public void deleteBudget(Long id) {
        if (id == null) throw new IllegalArgumentException("Budget ID cannot be null");
        budgetRepository.deleteById(id);
    }

    public Budget getBudgetById(Long id) {
        if (id == null) throw new IllegalArgumentException("Budget ID cannot be null");
        return budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
    }

    public List<BudgetSummary> getBudgetSummaries(User user) {
        return budgetRepository.findByUser(user)
                .stream()
                .map(budget -> {
                    BigDecimal spent = transactionRepository
                            .sumExpensesByCategory(budget.getCategory(), user);
                    if (spent == null) spent = BigDecimal.ZERO;
                    return new BudgetSummary(
                            budget.getCategory(),
                            budget.getLimitAmount(),
                            spent
                    );
                })
                .collect(Collectors.toList());
    }

    // ✅ Auto-distribute salary across all budget categories
    public void autoDistribute(BigDecimal salaryAmount, User user) {
        for (Map.Entry<String, BigDecimal> entry :
                BudgetDistributionConfig.PERCENTAGES.entrySet()) {

            String category = entry.getKey();
            BigDecimal percentage = entry.getValue();

            BigDecimal limit = salaryAmount
                    .multiply(percentage)
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            // Find existing budget for this category or create a new one
            Budget budget = budgetRepository
                    .findByCategoryAndUser(category, user)
                    .orElse(new Budget());

            budget.setCategory(category);
            budget.setLimitAmount(limit); // ✅ replaces existing limit
            budget.setUser(user);

            budgetRepository.save(budget);
        }
    }
}