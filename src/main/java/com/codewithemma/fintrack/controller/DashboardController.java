package com.codewithemma.fintrack.controller;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import com.codewithemma.fintrack.model.BudgetSummary;
import com.codewithemma.fintrack.model.Transaction;
import com.codewithemma.fintrack.model.User;
import com.codewithemma.fintrack.service.BudgetService;
import com.codewithemma.fintrack.service.TransactionService;
import com.codewithemma.fintrack.service.UserService;

@Controller
public class DashboardController {

    private final TransactionService transactionService;
    private final BudgetService budgetService;
    private final UserService userService;

    public DashboardController(TransactionService transactionService,
                               BudgetService budgetService,
                               UserService userService) {
        this.transactionService = transactionService;
        this.budgetService = budgetService;
        this.userService = userService;
    }

    @GetMapping("/")
    public String home() {
        return "redirect:/dashboard";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model, Authentication authentication) {

        // ✅ Resolve the logged-in user once
        User currentUser = userService.findByEmail(authentication.getName());

        model.addAttribute("fullName", currentUser.getFullName());
        model.addAttribute("email", currentUser.getEmail());

        // ✅ All data scoped to currentUser
        List<Transaction> transactions = transactionService.getAllTransactions(currentUser);

        model.addAttribute("totalIncome", transactionService.getTotalIncome(currentUser));
        model.addAttribute("totalExpenses", transactionService.getTotalExpenses(currentUser));
        model.addAttribute("netSavings", transactionService.getNetSavings(currentUser));
        model.addAttribute("recentTransactions", transactions);

        List<BudgetSummary> summaries = budgetService.getBudgetSummaries(currentUser);
        model.addAttribute("budgetSummaries", summaries);

        Map<String, BigDecimal> expensesByCategory = new LinkedHashMap<>();

        for (Transaction transaction : transactions) {
            if ("EXPENSE".equals(transaction.getType())) {
                String category = transaction.getCategory();
                BigDecimal amount = transaction.getAmount() != null
                        ? transaction.getAmount()
                        : BigDecimal.ZERO;

                expensesByCategory.put(
                        category,
                        expensesByCategory
                                .getOrDefault(category, BigDecimal.ZERO)
                                .add(amount)
                );
            }
        }

        model.addAttribute("chartLabels", expensesByCategory.keySet());
        model.addAttribute("chartData", expensesByCategory.values());

        return "dashboard";
    }
}