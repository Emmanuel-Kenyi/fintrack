package com.codewithemma.fintrack.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.service.BudgetService;

@Controller
@RequestMapping("/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public String listBudgets(Model model) {
        model.addAttribute("summaries", budgetService.getBudgetSummaries());
        model.addAttribute("budget", new Budget());
        return "budgets";
    }

    @PostMapping("/save")
    public String saveBudget(@ModelAttribute Budget budget) {
        budgetService.saveBudget(budget);
        return "redirect:/budgets";
    }

    @GetMapping("/delete/{id}")
    public String deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(id);
        return "redirect:/budgets";
    }
}