package com.budgetapp;

import com.budgetapp.model.User;
import com.budgetapp.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

/**
 * Clasa principala Spring Boot pentru aplicatia de buget.
 *
 * Metode importante:
 * - main(String[] args): porneste aplicatia Spring Boot
 * - initDatabase(UserRepository repository): initializeaza un utilizator default daca nu exista (id=1)
 */
@SpringBootApplication
public class BudgetAppApplication {

    public static void main(String[] args) {
        SpringApplication.run(BudgetAppApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(UserRepository repository) {
        return args -> {
            if (repository.findById(1L).isEmpty()) {
                System.out.println(">>> NU A GASIT UTILIZATORUL. <<<");

                User user = new User();
                user.setId(1L);
                user.setName("Flavius Fetitoiu");
                user.setMonthlyIncome(0.0);

                repository.save(user);
                System.out.println(">>> UTILIZATORUL A FOST CREAT CU SUCCES! <<<");
            } else {
                System.out.println(">>> UTILIZATORUL EXISTA DEJA. <<<");
            }
        };
    }
}