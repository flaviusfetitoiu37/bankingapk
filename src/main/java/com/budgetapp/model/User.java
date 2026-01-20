package com.budgetapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Model JPA pentru utilizatorul aplicatiei.
 *
 * Atribute:
 * - id: identificator unic in baza de date
 * - name: numele utilizatorului
 * - monthlyIncome: venitul lunar (valoare folosita pentru afisare/rapoarte, daca este cazul)
 *
 * Metode importante:
 * - User(): constructor fara argumente (Lombok / JPA)
 * - User(String, Double): constructor pentru creare rapida
 * - get/set pentru campuri: sunt generate de Lombok (@Data)
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private Double monthlyIncome;

    public User(String name, Double monthlyIncome) {
        this.name = name;
        this.monthlyIncome = monthlyIncome;
    }
}