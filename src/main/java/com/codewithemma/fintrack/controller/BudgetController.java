package com.codewithemma.fintrack.controller;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.User;
import com.codewithemma.fintrack.service.BudgetService;
import com.codewithemma.fintrack.service.UserService;

@Controller
@RequestMapping("/budgets")
public class BudgetController {

    private final BudgetService budgetService;
    private final UserService userService;

    public BudgetController(BudgetService budgetService, UserService userService) {
        this.budgetService = budgetService;
        this.userService = userService;
    }

    @GetMapping
    public String listBudgets(Model model, Authentication authentication) {
        User currentUser = userService.findByEmail(authentication.getName());
        model.addAttribute("summaries", budgetService.getBudgetSummaries(currentUser)); // ✅
        model.addAttribute("budget", new Budget());
        return "budgets";
    }

    @PostMapping("/save")
    public String saveBudget(@ModelAttribute Budget budget, Authentication authentication) {
        User currentUser = userService.findByEmail(authentication.getName());
        budgetService.saveBudget(budget, currentUser); // ✅
        return "redirect:/budgets";
    }

    @GetMapping("/delete/{id}")
    public String deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(id);
        return "redirect:/budgets";
    }
}