package com.billsplit.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ExpenseResponse {

    private Long expenseId;
    private String description;
    private BigDecimal totalAmount;
    private UserResponse paidBy;
    private LocalDate expenseDate;
    private String category;
    private String splitType;
    private List<ExpenseSplitInfo> splits;

    // Constructors
    public ExpenseResponse() {
    }

    // Getters and Setters
    public Long getExpenseId() {
        return expenseId;
    }

    public void setExpenseId(Long expenseId) {
        this.expenseId = expenseId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public UserResponse getPaidBy() {
        return paidBy;
    }

    public void setPaidBy(UserResponse paidBy) {
        this.paidBy = paidBy;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public void setExpenseDate(LocalDate expenseDate) {
        this.expenseDate = expenseDate;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSplitType() {
        return splitType;
    }

    public void setSplitType(String splitType) {
        this.splitType = splitType;
    }

    public List<ExpenseSplitInfo> getSplits() {
        return splits;
    }

    public void setSplits(List<ExpenseSplitInfo> splits) {
        this.splits = splits;
    }

    // Inner class for split information
    public static class ExpenseSplitInfo {
        private Long userId;
        private String userName;
        private BigDecimal amountOwed;
        private Boolean isPaid;

        public ExpenseSplitInfo() {
        }

        public ExpenseSplitInfo(Long userId, String userName, BigDecimal amountOwed, Boolean isPaid) {
            this.userId = userId;
            this.userName = userName;
            this.amountOwed = amountOwed;
            this.isPaid = isPaid;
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

        public BigDecimal getAmountOwed() {
            return amountOwed;
        }

        public void setAmountOwed(BigDecimal amountOwed) {
            this.amountOwed = amountOwed;
        }

        public Boolean getIsPaid() {
            return isPaid;
        }

        public void setIsPaid(Boolean isPaid) {
            this.isPaid = isPaid;
        }
    }
}