package com.budgetapp.repository;

import com.budgetapp.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
/**
 * Repository pentru entitatea Category.
 *
 * Metode importante:
 * - findByName(String name): cauta categoria dupa nume
 * - CRUD standard: sunt oferite de JpaRepository
 */
public interface CategoryRepository extends JpaRepository<Category, Long> {
    Category findByName(String name);
}