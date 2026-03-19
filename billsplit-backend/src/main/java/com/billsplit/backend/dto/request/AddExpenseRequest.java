package com.billsplit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class AddExpenseRequest {

    @NotNull(message = "Group ID is required")
    private Long groupId;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal totalAmount;

    @NotNull(message = "Paid by user ID is required")
    private Long paidById;

    @NotNull(message = "Expense date is required")
    private LocalDate expenseDate;

    private String category;

    @NotBlank(message = "Split type is required")
    private String splitType; // EQUAL, EXACT, PERCENTAGE

    private List<Long> splitAmongUserIds; // For equal split

    private Map<Long, BigDecimal> exactSplits; // For exact/percentage split

    // Constructors
    public AddExpenseRequest() {
    }

    // Getters and Setters
    public Long getGroupId() {
        return groupId;
    }

    public void setGroupId(Long groupId) {
        this.groupId = groupId;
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

    public Long getPaidById() {
        return paidById;
    }

    public void setPaidById(Long paidById) {
        this.paidById = paidById;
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

    public List<Long> getSplitAmongUserIds() {
        return splitAmongUserIds;
    }

    public void setSplitAmongUserIds(List<Long> splitAmongUserIds) {
        this.splitAmongUserIds = splitAmongUserIds;
    }

    public Map<Long, BigDecimal> getExactSplits() {
        return exactSplits;
    }

    public void setExactSplits(Map<Long, BigDecimal> exactSplits) {
        this.exactSplits = exactSplits;
    }
}
