package com.billsplit.backend.controller;

import com.billsplit.backend.dto.request.SettleUpRequest;
import com.billsplit.backend.dto.response.BalanceResponse;
import com.billsplit.backend.model.User;
import com.billsplit.backend.service.SettlementService;
import com.billsplit.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/balance")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class BalanceController {

    @Autowired
    private SettlementService settlementService;

    @Autowired
    private UserService userService;

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userService.findByUsername(username);
        return user.getUserId();
    }

    @GetMapping("/user")
    public ResponseEntity<BalanceResponse> getUserTotalBalance() {
        Long userId = getCurrentUserId();
        BalanceResponse balance = settlementService.getUserTotalBalance(userId);
        return ResponseEntity.ok(balance);
    }

    @GetMapping("/group/{groupId}")
    public ResponseEntity<BalanceResponse> getGroupBalance(@PathVariable Long groupId) {
        Long userId = getCurrentUserId();
        BalanceResponse balance = settlementService.getGroupBalance(groupId, userId);
        return ResponseEntity.ok(balance);
    }
}