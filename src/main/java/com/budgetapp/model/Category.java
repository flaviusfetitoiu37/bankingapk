package com.budgetapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Model JPA pentru o categorie de cheltuieli.
 *
 * Atribute:
 * - id: identificator unic in baza de date
 * - name: numele categoriei (unic)
 *
 * Metode importante:
 * - Category(): constructor fara argumente (Lombok / JPA)
 * - Category(String): constructor pentru setarea numelui
 * - getId/setId, getName/setName: sunt generate de Lombok (@Data)
 */
@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String name;

    public Category(String name) {
        this.name = name;
    }
}