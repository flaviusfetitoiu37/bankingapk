package com.budgetapp.model;

import jakarta.persistence.*;

/**
 * Model JPA(Java Persistence API) pentru un card al unui utilizator.
 *
 * Atribute:
 * - id: identificator unic in baza de date
 * - name: numele cardului (ex: "Revolut")
 * - balance: soldul curent al cardului
 * - userId: id-ul utilizatorului caruia ii apartine cardul
 *
 * Metode importante:
 * - Card(): constructor fara argumente (necesar pentru JPA)
 * - Card(String, Double, Long): constructor pentru creare rapida
 * - getId/setId, getName/setName, getBalance/setBalance, getUserId/setUserId: acces la atribute
 */
@Entity
@Table(name = "cards")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Double balance;
    private Long userId;

    public Card() {}

    public Card(String name, Double balance, Long userId) {
        this.name = name;
        this.balance = balance;
        this.userId = userId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Double getBalance() { return balance; }
    public void setBalance(Double balance) { this.balance = balance; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}