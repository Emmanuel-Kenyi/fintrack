package com.codewithemma.fintrack.Repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.codewithemma.fintrack.model.Transaction;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.category = :category AND t.type = 'EXPENSE'")
    BigDecimal sumExpensesByCategory(@Param("category") String category);

    @Query("SELECT DISTINCT t.category FROM Transaction t WHERE t.type = 'EXPENSE'")
    List<String> findDistinctExpenseCategories();
}