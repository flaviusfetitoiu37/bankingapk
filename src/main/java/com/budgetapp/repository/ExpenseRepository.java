package com.budgetapp.repository;

import com.budgetapp.model.Expense;
import com.budgetapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
/**
 * Repository pentru entitatea Expense.
 *
 * Metode importante:
 * - findByUser(User user): returneaza cheltuielile unui utilizator
 * - findByCategoryId(Long categoryId): returneaza cheltuielile dintr-o categorie
 * - CRUD standard: sunt oferite de JpaRepository
 */
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUser(User user);
    List<Expense> findByCategoryId(Long categoryId);
}