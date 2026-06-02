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

        Long transactionId = transaction.getId();

        if (transactionId != null) {

            Transaction existing = transactionRepository
                    .findById(transactionId)
                    .orElseThrow(() ->
                            new RuntimeException("Transaction not found"));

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

        Long transactionId = transaction.getId();

        if (transactionId != null) {

            Transaction existing = transactionRepository
                    .findById(transactionId)
                    .orElse(null);

            if (existing != null &&
                    "EXPENSE".equals(existing.getType())) {

                currentSpent =
                        currentSpent.subtract(existing.getAmount());
            }
        }

        BigDecimal newTotal =
                currentSpent.add(transaction.getAmount());

        if (newTotal.compareTo(budget.getLimitAmount()) > 0) {

            throw new RuntimeException(
                    "Budget exceeded for "
                            + transaction.getCategory()
                            + ". Limit: UGX "
                            + budget.getLimitAmount()
                            + ", Current: UGX "
                            + newTotal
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

        if (id == null) {
            throw new IllegalArgumentException(
                    "Transaction ID cannot be null");
        }

        return transactionRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));
    }

    public void deleteTransaction(Long id) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Transaction ID cannot be null");
        }

        transactionRepository.deleteById(id);
    }

    public BigDecimal getTotalByCategory(String category) {

        BigDecimal total =
                transactionRepository.sumExpensesByCategory(category);

        return total != null ? total : BigDecimal.ZERO;
    }
}