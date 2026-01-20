package com.budgetapp.model;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Model JPA pentru o tranzactie (venit sau cheltuiala).
 *
 * Atribute:
 * - id: identificator unic in baza de date
 * - amount: suma tranzactiei
 * - type: tipul tranzactiei (ex: "INCOME" sau "EXPENSE")
 * - category: categoria asociata (mai ales pentru cheltuieli)
 * - date: data tranzactiei (setata automat la creare)
 * - userId: id-ul utilizatorului
 * - cardId: id-ul cardului pe care s-a facut tranzactia
 *
 * Metode importante:
 * - Transaction(): constructor fara argumente (necesar pentru JPA)
 * - Transaction(Double, String, String, Long, Long): constructor care initializeaza campurile si seteaza date cu LocalDate.now()
 * - getId/getAmount/getType/getCategory/getDate/getUserId/getCardId: acces la atribute
 */
@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double amount;
    private String type;
    private String category;
    private LocalDate date;
    private Long userId;
    private Long cardId;

    public Transaction() {}

    public Transaction(Double amount, String type, String category, Long userId, Long cardId) {
        this.amount = amount;
        this.type = type;
        this.category = category;
        this.userId = userId;
        this.cardId = cardId;
        this.date = LocalDate.now();
    }

    // Getters si Setters
    public Long getId() { return id; }
    public Double getAmount() { return amount; }
    public String getType() { return type; }
    public String getCategory() { return category; }
    public LocalDate getDate() { return date; }
    public Long getUserId() { return userId; }
    public Long getCardId() { return cardId; }
}