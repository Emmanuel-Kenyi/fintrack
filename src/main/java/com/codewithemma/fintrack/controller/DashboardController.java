package com.codewithemma.fintrack.controller;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import com.codewithemma.fintrack.model.BudgetSummary;
import com.codewithemma.fintrack.model.Transaction;
import com.codewithemma.fintrack.service.BudgetService;
import com.codewithemma.fintrack.service.TransactionService;

@Controller
public class DashboardController {

    private final TransactionService transactionService;
    private final BudgetService budgetService;

    public DashboardController(TransactionService transactionService, BudgetService budgetService) {
        this.transactionService = transactionService;
        this.budgetService = budgetService;
    }

    @GetMapping("/")
    public String dashboard(Model model) {

        List<Transaction> transactions = transactionService.getAllTransactions();

        model.addAttribute("totalIncome", transactionService.getTotalIncome());
        model.addAttribute("totalExpenses", transactionService.getTotalExpenses());
        model.addAttribute("netSavings", transactionService.getNetSavings());
        model.addAttribute("recentTransactions", transactions);

        List<BudgetSummary> summaries = budgetService.getBudgetSummaries();
        model.addAttribute("budgetSummaries", summaries);

        Map<String, BigDecimal> expensesByCategory = new LinkedHashMap<>();

        for (Transaction transaction : transactions) {
            if ("EXPENSE".equals(transaction.getType())) {
                String category = transaction.getCategory();
                BigDecimal amount = transaction.getAmount();

                if (amount == null) {
                    amount = BigDecimal.ZERO;
                }

                expensesByCategory.put(
                        category,
                        expensesByCategory.getOrDefault(category, BigDecimal.ZERO).add(amount)
                );
            }
        }

        model.addAttribute("chartLabels", expensesByCategory.keySet());
        model.addAttribute("chartData", expensesByCategory.values());

        return "dashboard";
    }
}

