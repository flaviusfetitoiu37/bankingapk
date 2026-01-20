package com.budgetapp.repository;

import com.budgetapp.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Repository pentru entitatea Transaction.
 *
 * Metode importante:
 * - findByUserId(Long userId): returneaza tranzactiile unui utilizator
 * - deleteByCardId(Long cardId): sterge tranzactiile asociate unui card (folosit la stergerea cardului)
 * - CRUD standard: sunt oferite de JpaRepository
 */
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserId(Long userId);
    void deleteByCardId(Long cardId);
}