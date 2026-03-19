package com.billsplit.backend.controller;

import com.billsplit.backend.dto.request.AddExpenseRequest;
import com.billsplit.backend.dto.response.ExpenseResponse;
import com.billsplit.backend.model.User;
import com.billsplit.backend.service.ExpenseService;
import com.billsplit.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private UserService userService;

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userService.findByUsername(username);
        return user.getUserId();
    }

    @PostMapping
    public ResponseEntity<?> addExpense(@Valid @RequestBody AddExpenseRequest request) {
        Long userId = getCurrentUserId();
        ExpenseResponse expenseResponse = expenseService.addExpense(request, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Expense added successfully");
        response.put("expense", expenseResponse);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<List<ExpenseResponse>> getGroupExpenses(@PathVariable Long groupId) {
        Long userId = getCurrentUserId();
        List<ExpenseResponse> expenses = expenseService.getGroupExpenses(groupId, userId);
        return ResponseEntity.ok(expenses);
    }

    @PutMapping("/{expenseId}")
    public ResponseEntity<?> updateExpense(@PathVariable Long expenseId,
                                           @Valid @RequestBody AddExpenseRequest request) {
        Long userId = getCurrentUserId();
        ExpenseResponse expenseResponse = expenseService.updateExpense(expenseId, request, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Expense updated successfully");
        response.put("expense", expenseResponse);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long expenseId) {
        Long userId = getCurrentUserId();
        expenseService.deleteExpense(expenseId, userId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Expense deleted successfully");

        return ResponseEntity.ok(response);
    }
}