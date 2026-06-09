package com.codewithemma.fintrack.Repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.codewithemma.fintrack.model.Transaction;
import com.codewithemma.fintrack.model.User;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // ✅ Filter by user
    List<Transaction> findByUser(User user);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.category = :category AND t.type = 'EXPENSE' AND t.user = :user")
    BigDecimal sumExpensesByCategory(@Param("category") String category,
                                     @Param("user") User user);

    @Query("SELECT DISTINCT t.category FROM Transaction t " +
           "WHERE t.type = 'EXPENSE' AND t.user = :user")
    List<String> findDistinctExpenseCategories(@Param("user") User user);
}