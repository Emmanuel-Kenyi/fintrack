package com.codewithemma.fintrack.controller;

import java.time.LocalDate;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import com.codewithemma.fintrack.model.Transaction;
import com.codewithemma.fintrack.model.User;
import com.codewithemma.fintrack.service.TransactionService;
import com.codewithemma.fintrack.service.UserService;

@Controller
@RequestMapping("/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserService userService;

    public TransactionController(TransactionService transactionService,
                                 UserService userService) {
        this.transactionService = transactionService;
        this.userService = userService;
    }

    @GetMapping
    public String listTransactions(Model model, Authentication authentication) {
        User currentUser = userService.findByEmail(authentication.getName());
        model.addAttribute("fullName", currentUser.getFullName());
        model.addAttribute("transactions", transactionService.getAllTransactions(currentUser)); // ✅
        return "transactions";
    }

    @GetMapping("/new")
    public String showForm(Model model, Authentication authentication) {
        User currentUser = userService.findByEmail(authentication.getName());
        model.addAttribute("fullName", currentUser.getFullName());
        model.addAttribute("transaction", new Transaction());
        return "transaction-form";
    }

    @PostMapping("/save")
    public String saveTransaction(@ModelAttribute Transaction transaction,
                                  Authentication authentication) { // ✅ added Authentication
        User currentUser = userService.findByEmail(authentication.getName());

        if (transaction.getDate() == null) {
            transaction.setDate(LocalDate.now());
        }

        transactionService.saveTransaction(transaction, currentUser); // ✅
        return "redirect:/transactions";
    }

    @GetMapping("/edit/{id}")
    public String showEditForm(@PathVariable Long id, Model model,
                               Authentication authentication) {
        User currentUser = userService.findByEmail(authentication.getName());
        model.addAttribute("fullName", currentUser.getFullName());
        model.addAttribute("transaction", transactionService.getTransactionById(id));
        return "transaction-form";
    }

    @GetMapping("/delete/{id}")
    public String deleteTransaction(@PathVariable Long id) {
        transactionService.deleteTransaction(id);
        return "redirect:/transactions";
    }
}