package com.budgetapp.repository;

import com.budgetapp.model.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Repository pentru entitatea Card.
 *
 * Metode importante:
 * - findByUserId(Long userId): returneaza toate cardurile unui utilizator
 * - CRUD standard: sunt oferite de JpaRepository
 */
public interface CardRepository extends JpaRepository<Card, Long> {
    List<Card> findByUserId(Long userId);
}