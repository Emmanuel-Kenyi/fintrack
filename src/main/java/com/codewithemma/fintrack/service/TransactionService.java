package com.codewithemma.fintrack.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.codewithemma.fintrack.Repository.BudgetRepository;
import com.codewithemma.fintrack.Repository.TransactionRepository;
import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.Transaction;
import com.codewithemma.fintrack.model.User;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetService budgetService; // ✅ injected

    public TransactionService(TransactionRepository transactionRepository,
                              BudgetRepository budgetRepository,
                              BudgetService budgetService) {
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.budgetService = budgetService;
    }

    public List<Transaction> getAllTransactions(User user) {
        return transactionRepository.findByUser(user);
    }

    public void saveTransaction(Transaction transaction, User user) {
        transaction.setUser(user);
        validateBudgetLimit(transaction, user);

        Long transactionId = transaction.getId();

        if (transactionId != null) {
            Transaction existing = transactionRepository
                    .findById(transactionId)
                    .orElseThrow(() -> new RuntimeException("Transaction not found"));

            existing.setDescription(transaction.getDescription());
            existing.setAmount(transaction.getAmount());
            existing.setType(transaction.getType());
            existing.setCategory(transaction.getCategory());
            existing.setDate(transaction.getDate());

            transactionRepository.save(existing);
        } else {
            transactionRepository.save(transaction);
        }

        // ✅ Auto-distribute if this is a Salary income
        if ("INCOME".equals(transaction.getType()) &&
                "Salary".equals(transaction.getCategory())) {
            budgetService.autoDistribute(transaction.getAmount(), user);
        }
    }

    private void validateBudgetLimit(Transaction transaction, User user) {
        if (!"EXPENSE".equals(transaction.getType())) return;

        Budget budget = budgetRepository
                .findByCategoryAndUser(transaction.getCategory(), user)
                .orElse(null);

        if (budget == null) return;

        BigDecimal currentSpent = transactionRepository
                .sumExpensesByCategory(transaction.getCategory(), user);

        if (currentSpent == null) currentSpent = BigDecimal.ZERO;

        Long transactionId = transaction.getId();

        if (transactionId != null) {
            Transaction existing = transactionRepository
                    .findById(transactionId)
                    .orElse(null);

            if (existing != null && "EXPENSE".equals(existing.getType())) {
                currentSpent = currentSpent.subtract(existing.getAmount());
            }
        }

        BigDecimal newTotal = currentSpent.add(transaction.getAmount());

        if (newTotal.compareTo(budget.getLimitAmount()) > 0) {
            throw new RuntimeException(
                    "Budget exceeded for " + transaction.getCategory()
                    + ". Limit: UGX " + budget.getLimitAmount()
                    + ", Current: UGX " + newTotal);
        }
    }

    public BigDecimal getTotalIncome(User user) {
        return transactionRepository.findByUser(user).stream()
                .filter(t -> "INCOME".equals(t.getType()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getTotalExpenses(User user) {
        return transactionRepository.findByUser(user).stream()
                .filter(t -> "EXPENSE".equals(t.getType()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getNetSavings(User user) {
        return getTotalIncome(user).subtract(getTotalExpenses(user));
    }

    public Transaction getTransactionById(Long id) {
        if (id == null) throw new IllegalArgumentException("Transaction ID cannot be null");
        return transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
    }

    public void deleteTransaction(Long id) {
        if (id == null) throw new IllegalArgumentException("Transaction ID cannot be null");
        transactionRepository.deleteById(id);
    }

    public BigDecimal getTotalByCategory(String category, User user) {
        BigDecimal total = transactionRepository.sumExpensesByCategory(category, user);
        return total != null ? total : BigDecimal.ZERO;
    }
}