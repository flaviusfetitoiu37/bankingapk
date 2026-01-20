package com.budgetapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

/**
 * Model JPA pentru o cheltuiala.
 *
 * Atribute:
 * - id: identificator unic in baza de date
 * - amount: suma cheltuita
 * - date: data cheltuielii
 * - description: descriere optionala
 * - category: categoria cheltuielii (relatie ManyToOne)
 * - user: utilizatorul care a facut cheltuiala (relatie ManyToOne)
 *
 * Metode importante:
 * - Expense(...): constructor pentru creare cu toate campurile esentiale
 * - get/set pentru campuri: sunt generate de Lombok (@Data)
 */
@Entity
@Table(name = "expenses")
@Data
@NoArgsConstructor
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double amount;
    private LocalDate date;
    private String description;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    public Expense(Double amount, LocalDate date, String description, Category category, User user) {
        this.amount = amount;
        this.date = date;
        this.description = description;
        this.category = category;
        this.user = user;
    }
}