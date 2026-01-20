package com.budgetapp.repository;

import com.budgetapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
/**
 * Repository pentru entitatea User.
 *
 * Metode importante:
 * - CRUD standard: sunt oferite de JpaRepository
 */
public interface UserRepository extends JpaRepository<User, Long> {
}