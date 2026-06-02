package com.codewithemma.fintrack.controller;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.codewithemma.fintrack.model.User;
import com.codewithemma.fintrack.service.UserService;

@Controller
public class AccountController {

    private final UserService userService;

    public AccountController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }

    @GetMapping("/register")
    public String registerPage(Model model) {
        model.addAttribute("user", new User());
        return "register";
    }

    @PostMapping("/register")
    public String registerUser(
            @ModelAttribute("user") User user,
            Model model) {

        try {
            userService.registerUser(user);
            return "redirect:/login?success";
        } catch (RuntimeException e) {
            model.addAttribute("error", e.getMessage());
            return "register";
        }
    }

    @GetMapping("/settings")
    public String settings(Model model,
                           Authentication authentication) {

        User user = userService.findByEmail(
                authentication.getName());

        model.addAttribute("user", user);

        return "account-settings";
    }

    @PostMapping("/change-password")
    public String changePassword(
            @RequestParam String currentPassword,
            @RequestParam String newPassword,
            @RequestParam String confirmPassword,
            Authentication authentication) {

        if (!newPassword.equals(confirmPassword)) {
            return "redirect:/settings?error=password_mismatch";
        }

        try {
            User user = userService.findByEmail(
                    authentication.getName());

            userService.changePassword(
                    user,
                    currentPassword,
                    newPassword);

            return "redirect:/settings?success=password_changed";

        } catch (RuntimeException e) {
            return "redirect:/settings?error=current_password";
        }
    }
}