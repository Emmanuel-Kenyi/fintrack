package com.codewithemma.fintrack.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.codewithemma.fintrack.Repository.BudgetRepository;
import com.codewithemma.fintrack.Repository.TransactionRepository;
import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.BudgetSummary;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository) {

        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    public Budget saveBudget(Budget budget) {

        if (budget == null) {
            throw new IllegalArgumentException("Budget cannot be null");
        }

        budgetRepository.findByCategory(budget.getCategory())
                .ifPresent(existing -> budget.setId(existing.getId()));

        return budgetRepository.save(budget);
    }

    public void deleteBudget(Long id) {

        if (id == null) {
            throw new IllegalArgumentException("Budget ID cannot be null");
        }

        budgetRepository.deleteById(id);
    }

    public Budget getBudgetById(Long id) {

        if (id == null) {
            throw new IllegalArgumentException("Budget ID cannot be null");
        }

        return budgetRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Budget not found"));
    }

    public List<BudgetSummary> getBudgetSummaries() {

        return budgetRepository.findAll()
                .stream()
                .map(budget -> {

                    BigDecimal spent =
                            transactionRepository.sumExpensesByCategory(
                                    budget.getCategory());

                    if (spent == null) {
                        spent = BigDecimal.ZERO;
                    }

                    return new BudgetSummary(
                            budget.getCategory(),
                            budget.getLimitAmount(),
                            spent
                    );
                })
                .collect(Collectors.toList());
    }
}