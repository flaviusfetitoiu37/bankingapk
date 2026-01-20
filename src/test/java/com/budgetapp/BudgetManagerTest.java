package com.budgetapp;

import com.budgetapp.model.Card;
import com.budgetapp.model.User;
import com.budgetapp.repository.CardRepository;
import com.budgetapp.repository.TransactionRepository;
import com.budgetapp.repository.UserRepository;
import com.budgetapp.service.BudgetManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

/**
 * Teste unitare pentru clasa de service BudgetManager.
 *
 * Atribute:
 * - userRepository: mock pentru accesul la utilizatori
 * - cardRepository: mock pentru accesul la carduri
 * - transactionRepository: mock pentru accesul la tranzactii
 * - budgetManager: instanta testata, in care se injecteaza mock-urile
 * - dummyUser: utilizator dummy folosit in teste
 *
 * Metode importante:
 * - setUp(): initializeaza un utilizator dummy(fictiv) si configureaza comportamentul de baza al userRepository
 * - testGetTotalBalance(): verifica metoda getTotalBalance, calculul sumei soldurilor de pe carduri
 * - testAddIncome(): verifica metoda addIncome, actualizarea soldului si salvarea tranzactiei de tip INCOME
 * - testCreateExpense(): verifica metoda createExpense, scaderea soldului si salvarea cheltuielii
 */
@ExtendWith(MockitoExtension.class)
public class BudgetManagerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private CardRepository cardRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @InjectMocks
    private BudgetManager budgetManager;

    private User dummyUser;

    @BeforeEach
    public void setUp() {
        dummyUser = new User();
        ReflectionTestUtils.setField(dummyUser, "id", 1L);
        dummyUser.setName("Test User");
        dummyUser.setMonthlyIncome(0.0);

        lenient().when(userRepository.findAll()).thenReturn(Collections.singletonList(dummyUser));
    }

    @Test
    public void testGetTotalBalance() {
        Card c1 = new Card();
        c1.setBalance(100.0);

        Card c2 = new Card();
        c2.setBalance(50.5);

        when(cardRepository.findByUserId(1L)).thenReturn(Arrays.asList(c1, c2));

        Double total = budgetManager.getTotalBalance(1L);

        assertEquals(150.5, total);
    }

    @Test
    public void testAddIncome() {
        Long cardId = 10L;
        Card card = new Card();
        ReflectionTestUtils.setField(card, "id", cardId);
        card.setBalance(100.0);

        when(cardRepository.findById(cardId)).thenReturn(Optional.of(card));

        budgetManager.addIncome(1L, cardId, 50.0);

        assertEquals(150.0, card.getBalance());

        verify(cardRepository).save(card);
        verify(transactionRepository).save(argThat(t ->
                t.getAmount() == 50.0 &&
                        "INCOME".equals(t.getType())
        ));
    }

    @Test
    public void testCreateExpense() {
        Long cardId = 20L;
        Card card = new Card();
        ReflectionTestUtils.setField(card, "id", cardId);
        card.setBalance(200.0);

        when(cardRepository.findById(cardId)).thenReturn(Optional.of(card));

        budgetManager.createExpense(1L, cardId, 50.0, "Mâncare");

        assertEquals(150.0, card.getBalance());
        verify(cardRepository).save(card);
    }
}