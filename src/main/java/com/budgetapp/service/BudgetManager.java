package com.budgetapp.service;

import com.budgetapp.model.Card;
import com.budgetapp.model.Transaction;
import com.budgetapp.model.User;
import com.budgetapp.repository.CardRepository;
import com.budgetapp.repository.TransactionRepository;
import com.budgetapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service care gestioneaza logica de buget (carduri si tranzactii).
 *
 * Atribute:
 * - userRepository: acces la utilizatori
 * - cardRepository: acces la carduri
 * - transactionRepository: acces la tranzactii
 *
 * Metode importante:
 * - getFirstUser(): obtine primul user sau creeaza unul nou daca nu exista
 * - getTotalBalance(userId): calculeaza soldul total pe toate cardurile userului
 * - getTotalIncome(userId, cardId): total venituri, optional filtrat pe card
 * - getTotalExpense(userId, cardId): total cheltuieli, optional filtrat pe card
 * - getExpenseStats(userId): suma cheltuielilor grupata pe categorie
 * - getUserCards(userId): lista cardurilor userului
 * - getTransactions(userId, cardId): lista tranzactiilor, optional filtrata pe card
 * - saveCard(userId, cardName, newBalance, cardId): creeaza sau actualizeaza un card; poate salva si o tranzactie initiala
 * - addIncome(userId, cardId, amount): creste soldul cardului si salveaza tranzactie de tip INCOME
 * - createExpense(userId, cardId, amount, category): scade soldul cardului si salveaza tranzactie de tip EXPENSE
 * - deleteTransaction(transactionId, shouldRefund): sterge tranzactia si optional ajusteaza soldul cardului
 * - deleteCard(cardId): sterge tranzactiile cardului si apoi cardul
 */
@Service
public class BudgetManager {

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;

    @Autowired
    public BudgetManager(UserRepository userRepository, CardRepository cardRepository, TransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
    }

    private User getFirstUser() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            User newUser = new User();
            newUser.setName("Flavius Fetițoiu");
            newUser.setMonthlyIncome(0.0);
            return userRepository.save(newUser);
        }
        return users.get(0);
    }

    public Double getTotalBalance(Long userId) {
        return cardRepository.findByUserId(getFirstUser().getId()).stream()
                .mapToDouble(c -> c.getBalance() != null ? c.getBalance() : 0.0).sum();
    }

    public Double getTotalIncome(Long userId, Long cardId) {
        return transactionRepository.findByUserId(getFirstUser().getId()).stream()
                .filter(t -> cardId == null || (t.getCardId() != null && t.getCardId().equals(cardId)))
                .filter(t -> "INCOME".equals(t.getType()))
                .mapToDouble(t -> t.getAmount() != null ? t.getAmount() : 0.0).sum();
    }

    public Double getTotalExpense(Long userId, Long cardId) {
        return transactionRepository.findByUserId(getFirstUser().getId()).stream()
                .filter(t -> cardId == null || (t.getCardId() != null && t.getCardId().equals(cardId)))
                .filter(t -> "EXPENSE".equals(t.getType()))
                .mapToDouble(t -> t.getAmount() != null ? t.getAmount() : 0.0).sum();
    }

    public Map<String, Double> getExpenseStats(Long userId) {
        List<Transaction> transactions = transactionRepository.findByUserId(getFirstUser().getId());
        return transactions.stream()
                .filter(t -> "EXPENSE".equals(t.getType()))
                .collect(Collectors.groupingBy(
                        t -> t.getCategory() != null ? t.getCategory() : "Altele",
                        Collectors.summingDouble(t -> t.getAmount() != null ? t.getAmount() : 0.0)
                ));
    }

    public List<Card> getUserCards(Long userId) {
        return cardRepository.findByUserId(getFirstUser().getId());
    }

    public List<Transaction> getTransactions(Long userId, Long cardId) {
        return transactionRepository.findByUserId(getFirstUser().getId()).stream()
                .filter(t -> cardId == null || (t.getCardId() != null && t.getCardId().equals(cardId)))
                .collect(Collectors.toList());
    }

    @Transactional
    public Card saveCard(Long userId, String cardName, Double newBalance, Long cardId) {
        User user = getFirstUser();
        Card card;

        if (newBalance == null || newBalance.isNaN()) newBalance = 0.0;

        if (cardId != null && cardRepository.existsById(cardId)) {
            card = cardRepository.findById(cardId).get();
        } else {
            card = new Card();
            card.setUserId(user.getId());
            if (newBalance > 0) {
                card = cardRepository.save(card);
                transactionRepository.save(new Transaction(newBalance, "INCOME", "Sold Inițial", user.getId(), card.getId()));
            }
        }

        card.setName(cardName);
        card.setBalance(newBalance);
        return cardRepository.save(card);
    }

    @Transactional
    public void addIncome(Long userId, Long cardId, Double amount) {
        Optional<Card> cardOpt = cardRepository.findById(cardId);
        if (cardOpt.isPresent()) {
            Card card = cardOpt.get();
            Double currentBalance = card.getBalance() != null ? card.getBalance() : 0.0;
            card.setBalance(currentBalance + amount);
            cardRepository.save(card);
            transactionRepository.save(new Transaction(amount, "INCOME", "Alimentare", getFirstUser().getId(), cardId));
        } else {
            throw new RuntimeException("Cardul nu exista");
        }
    }

    @Transactional
    public void createExpense(Long userId, Long cardId, Double amount, String category) {
        Optional<Card> cardOpt = cardRepository.findById(cardId);
        if (cardOpt.isPresent()) {
            Card card = cardOpt.get();
            Double currentBalance = card.getBalance() != null ? card.getBalance() : 0.0;
            if (currentBalance < amount - 0.01) throw new RuntimeException("Fonduri Insuficiente");

            card.setBalance(currentBalance - amount);
            cardRepository.save(card);
            transactionRepository.save(new Transaction(amount, "EXPENSE", category, getFirstUser().getId(), cardId));
        } else {
            throw new RuntimeException("Cardul nu exista");
        }
    }

    @Transactional
    public void deleteTransaction(Long transactionId, boolean shouldRefund) {
        Optional<Transaction> tOpt = transactionRepository.findById(transactionId);
        if (tOpt.isPresent()) {
            Transaction t = tOpt.get();
            if (shouldRefund && t.getCardId() != null) {
                Optional<Card> cardOpt = cardRepository.findById(t.getCardId());
                if (cardOpt.isPresent()) {
                    Card card = cardOpt.get();
                    Double currentBal = card.getBalance() != null ? card.getBalance() : 0.0;
                    if ("EXPENSE".equals(t.getType())) card.setBalance(currentBal + t.getAmount());
                    else if ("INCOME".equals(t.getType())) card.setBalance(currentBal - t.getAmount());
                    cardRepository.save(card);
                }
            }
            transactionRepository.deleteById(transactionId);
        }
    }

    @Transactional
    public void deleteCard(Long cardId) {
        transactionRepository.deleteByCardId(cardId);
        cardRepository.deleteById(cardId);
    }
}