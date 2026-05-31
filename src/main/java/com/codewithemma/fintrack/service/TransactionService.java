package com.codewithemma.fintrack.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.codewithemma.fintrack.Repository.BudgetRepository;
import com.codewithemma.fintrack.Repository.TransactionRepository;
import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.Transaction;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              BudgetRepository budgetRepository) {
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public void saveTransaction(Transaction transaction) {
        validateBudgetLimit(transaction);

        if (transaction.getId() != null) {
            Transaction existing = transactionRepository.findById(transaction.getId()).orElseThrow();

            existing.setDescription(transaction.getDescription());
            existing.setAmount(transaction.getAmount());
            existing.setType(transaction.getType());
            existing.setCategory(transaction.getCategory());
            existing.setDate(transaction.getDate());

            transactionRepository.save(existing);
        } else {
            transactionRepository.save(transaction);
        }
    }

    private void validateBudgetLimit(Transaction transaction) {
        if (!"EXPENSE".equals(transaction.getType())) {
            return;
        }

        Budget budget = budgetRepository
                .findByCategory(transaction.getCategory())
                .orElse(null);

        if (budget == null) {
            return;
        }

        BigDecimal currentSpent = transactionRepository
                .sumExpensesByCategory(transaction.getCategory());

        if (currentSpent == null) {
            currentSpent = BigDecimal.ZERO;
        }

        if (transaction.getId() != null) {
            Transaction existing = transactionRepository.findById(transaction.getId()).orElse(null);

            if (existing != null && "EXPENSE".equals(existing.getType())) {
                currentSpent = currentSpent.subtract(existing.getAmount());
            }
        }

        BigDecimal newTotal = currentSpent.add(transaction.getAmount());

        if (newTotal.compareTo(budget.getLimitAmount()) > 0) {
            throw new RuntimeException(
                    "Budget exceeded for " + transaction.getCategory()
            );
        }
    }

    public BigDecimal getTotalIncome() {
        return transactionRepository.findAll()
                .stream()
                .filter(t -> "INCOME".equals(t.getType()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getTotalExpenses() {
        return transactionRepository.findAll()
                .stream()
                .filter(t -> "EXPENSE".equals(t.getType()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getNetSavings() {
        return getTotalIncome().subtract(getTotalExpenses());
    }

    public Transaction getTransactionById(Long id) {
        return transactionRepository.findById(id).orElseThrow();
    }

    public void deleteTransaction(Long id) {
        transactionRepository.deleteById(id);
    }

    public BigDecimal getTotalByCategory(String category) {
        BigDecimal total = transactionRepository.sumExpensesByCategory(category);
        return total != null ? total : BigDecimal.ZERO;
    }
}