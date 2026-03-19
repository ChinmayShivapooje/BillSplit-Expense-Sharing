package com.billsplit.backend.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class BalanceResponse {

    private BigDecimal totalOwed;      // Total amount user owes to others
    private BigDecimal totalLent;      // Total amount others owe to user
    private BigDecimal netBalance;     // Net balance (positive = gets back, negative = owes)
    private List<BalanceDetail> balanceDetails;

    // Constructors
    public BalanceResponse() {
    }

    // Getters and Setters
    public BigDecimal getTotalOwed() {
        return totalOwed;
    }

    public void setTotalOwed(BigDecimal totalOwed) {
        this.totalOwed = totalOwed;
    }

    public BigDecimal getTotalLent() {
        return totalLent;
    }

    public void setTotalLent(BigDecimal totalLent) {
        this.totalLent = totalLent;
    }

    public BigDecimal getNetBalance() {
        return netBalance;
    }

    public void setNetBalance(BigDecimal netBalance) {
        this.netBalance = netBalance;
    }

    public List<BalanceDetail> getBalanceDetails() {
        return balanceDetails;
    }

    public void setBalanceDetails(List<BalanceDetail> balanceDetails) {
        this.balanceDetails = balanceDetails;
    }

    // Inner class for detailed balance info
    public static class BalanceDetail {
        private Long userId;
        private String userName;
        private BigDecimal amount;
        private String type; // "owes" or "gets_back"

        public BalanceDetail() {
        }

        public BalanceDetail(Long userId, String userName, BigDecimal amount, String type) {
            this.userId = userId;
            this.userName = userName;
            this.amount = amount;
            this.type = type;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public String getUserName() {
            return userName;
        }

        public void setUserName(String userName) {
            this.userName = userName;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }
    }
}