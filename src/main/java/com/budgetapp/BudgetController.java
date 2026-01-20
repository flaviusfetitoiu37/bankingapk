package com.budgetapp;

import com.budgetapp.model.Card;
import com.budgetapp.model.Transaction;
import com.budgetapp.service.BudgetManager;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * Controller REST pentru API-ul aplicatiei de buget (prefix /api).
 *
 * Atribute:
 * - budgetManager: service-ul care contine logica de business
 *
 * Metode importante (endpoint-uri):
 * - GET /balance: getBalance(userId) - total sold pe toate cardurile
 * - GET /income-total: getIncome(userId, cardId) - total venituri (optional filtrat pe card)
 * - GET /expense-total: getExpense(userId, cardId) - total cheltuieli (optional filtrat pe card)
 * - GET /stats: getStats(userId) - statistica pe categorii pentru cheltuieli
 * - GET /cards: getCards(userId) - lista cardurilor utilizatorului
 * - GET /transactions: getTransactions(userId, cardId) - lista tranzactiilor (optional filtrat pe card)
 * - POST /cards: saveCard(userId, name, balance, cardId) - creeaza/actualizeaza card
 * - POST /income: addIncome(userId, cardId, amount) - adauga venit pe un card
 * - POST /expense: createExpense(userId, cardId, amount, category) - adauga cheltuiala pe un card
 * - DELETE /transactions/{id}: deleteTransaction(id, refund) - sterge tranzactie (optional face refund pe card)
 * - DELETE /cards/{id}: deleteCard(id) - sterge card si tranzactiile lui
 */
@RestController
@RequestMapping("/api")
public class BudgetController {

    private final BudgetManager budgetManager;

    @Autowired
    public BudgetController(BudgetManager budgetManager) {
        this.budgetManager = budgetManager;
    }

    @GetMapping("/balance")
    public Double getBalance(@RequestParam Long userId) {
        return budgetManager.getTotalBalance(userId);
    }

    @GetMapping("/income-total")
    public Double getIncome(@RequestParam Long userId, @RequestParam(required = false) Long cardId) {
        return budgetManager.getTotalIncome(userId, cardId);
    }

    @GetMapping("/expense-total")
    public Double getExpense(@RequestParam Long userId, @RequestParam(required = false) Long cardId) {
        return budgetManager.getTotalExpense(userId, cardId);
    }

    @GetMapping("/stats")
    public Map<String, Double> getStats(@RequestParam Long userId) {
        return budgetManager.getExpenseStats(userId);
    }

    @GetMapping("/cards")
    public List<Card> getCards(@RequestParam Long userId) {
        return budgetManager.getUserCards(userId);
    }

    @GetMapping("/transactions")
    public List<Transaction> getTransactions(@RequestParam Long userId, @RequestParam(required = false) Long cardId) {
        return budgetManager.getTransactions(userId, cardId);
    }

    @PostMapping("/cards")
    public Card saveCard(@RequestParam Long userId,
                         @RequestParam String name,
                         @RequestParam Double balance,
                         @RequestParam(required = false) Long cardId) {
        return budgetManager.saveCard(userId, name, balance, cardId);
    }

    @PostMapping("/income")
    public void addIncome(@RequestParam Long userId,
                          @RequestParam Long cardId,
                          @RequestParam Double amount) {
        budgetManager.addIncome(userId, cardId, amount);
    }

    @PostMapping("/expense")
    public void createExpense(@RequestParam Long userId,
                              @RequestParam Long cardId,
                              @RequestParam Double amount,
                              @RequestParam String category) {
        budgetManager.createExpense(userId, cardId, amount, category);
    }

    @DeleteMapping("/transactions/{id}")
    public void deleteTransaction(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean refund) {
        budgetManager.deleteTransaction(id, refund);
    }

    @DeleteMapping("/cards/{id}")
    public void deleteCard(@PathVariable Long id) {
        budgetManager.deleteCard(id);
    }
}