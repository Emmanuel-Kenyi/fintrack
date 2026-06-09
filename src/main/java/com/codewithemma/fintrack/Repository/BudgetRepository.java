package com.codewithemma.fintrack.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codewithemma.fintrack.model.Budget;
import com.codewithemma.fintrack.model.User;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    // ✅ Filter by user
    List<Budget> findByUser(User user);

    Optional<Budget> findByCategoryAndUser(String category, User user);
}