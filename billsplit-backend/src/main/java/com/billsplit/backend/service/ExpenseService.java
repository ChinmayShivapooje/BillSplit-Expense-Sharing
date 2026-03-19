package com.billsplit.backend.service;

import com.billsplit.backend.dto.request.AddExpenseRequest;
import com.billsplit.backend.dto.response.ExpenseResponse;
import com.billsplit.backend.dto.response.UserResponse;
import com.billsplit.backend.exception.BadRequestException;
import com.billsplit.backend.exception.ResourceNotFoundException;
import com.billsplit.backend.model.*;
import com.billsplit.backend.repository.ExpenseRepository;
import com.billsplit.backend.repository.ExpenseSplitRepository;
import com.billsplit.backend.repository.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.billsplit.backend.model.SplitType;


import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private ExpenseSplitRepository expenseSplitRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private GroupService groupService;

    @Transactional
    public ExpenseResponse addExpense(AddExpenseRequest request, Long userId) {
        // Validate group membership
        if (!groupService.isUserMemberOfGroup(request.getGroupId(), userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        User paidBy = userService.findById(request.getPaidById());

        // Create expense
        Expense expense = new Expense();
        expense.setGroup(group);
        expense.setDescription(request.getDescription());
        expense.setTotalAmount(request.getTotalAmount());
        expense.setPaidBy(paidBy);
        expense.setExpenseDate(request.getExpenseDate());
        expense.setCategory(request.getCategory());

        // Set split type
        if ("EQUAL".equalsIgnoreCase(request.getSplitType())) {
            expense.setSplitType(SplitType.EQUAL);
        } else if ("EXACT".equalsIgnoreCase(request.getSplitType())) {
            expense.setSplitType(SplitType.EXACT);
        } else if ("PERCENTAGE".equalsIgnoreCase(request.getSplitType())) {
            expense.setSplitType(SplitType.PERCENTAGE);
        }

        Expense savedExpense = expenseRepository.save(expense);

        // Create expense splits based on split type
        createExpenseSplits(savedExpense, request);

        return convertToExpenseResponse(savedExpense);
    }

    private void createExpenseSplits(Expense expense, AddExpenseRequest request) {
        if ("EQUAL".equalsIgnoreCase(request.getSplitType())) {
            // Equal split
            List<Long> userIds = request.getSplitAmongUserIds();
            if (userIds == null || userIds.isEmpty()) {
                throw new BadRequestException("Split among user IDs required for equal split");
            }

            BigDecimal splitAmount = expense.getTotalAmount()
                    .divide(BigDecimal.valueOf(userIds.size()), 2, RoundingMode.HALF_UP);

            for (Long splitUserId : userIds) {
                User user = userService.findById(splitUserId);
                ExpenseSplit split = new ExpenseSplit(expense, user, splitAmount);
                expenseSplitRepository.save(split);
            }

        } else if ("EXACT".equalsIgnoreCase(request.getSplitType()) ||
                "PERCENTAGE".equalsIgnoreCase(request.getSplitType())) {
            // Exact or percentage split
            Map<Long, BigDecimal> splits = request.getExactSplits();
            if (splits == null || splits.isEmpty()) {
                throw new BadRequestException("Exact splits required");
            }

            for (Map.Entry<Long, BigDecimal> entry : splits.entrySet()) {
                User user = userService.findById(entry.getKey());
                ExpenseSplit split = new ExpenseSplit(expense, user, entry.getValue());
                expenseSplitRepository.save(split);
            }
        }
    }

    public List<ExpenseResponse> getGroupExpenses(Long groupId, Long userId) {
        if (!groupService.isUserMemberOfGroup(groupId, userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        List<Expense> expenses = expenseRepository.findByGroupOrderByExpenseDateDesc(group);

        return expenses.stream()
                .map(this::convertToExpenseResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public ExpenseResponse updateExpense(Long expenseId, AddExpenseRequest request, Long userId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        // Check if user is the one who paid
        if (!expense.getPaidBy().getUserId().equals(userId)) {
            throw new BadRequestException("Only the payer can update this expense");
        }

        // Update expense
        expense.setDescription(request.getDescription());
        expense.setTotalAmount(request.getTotalAmount());
        expense.setExpenseDate(request.getExpenseDate());
        expense.setCategory(request.getCategory());

        Expense updatedExpense = expenseRepository.save(expense);

        return convertToExpenseResponse(updatedExpense);
    }

    @Transactional
    public void deleteExpense(Long expenseId, Long userId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found"));

        // Check if user is the one who paid
        if (!expense.getPaidBy().getUserId().equals(userId)) {
            throw new BadRequestException("Only the payer can delete this expense");
        }

        expenseRepository.delete(expense);
    }

    private ExpenseResponse convertToExpenseResponse(Expense expense) {
        ExpenseResponse response = new ExpenseResponse();
        response.setExpenseId(expense.getExpenseId());
        response.setDescription(expense.getDescription());
        response.setTotalAmount(expense.getTotalAmount());
        response.setPaidBy(userService.convertToUserResponse(expense.getPaidBy()));
        response.setExpenseDate(expense.getExpenseDate());
        response.setCategory(expense.getCategory());
        response.setSplitType(expense.getSplitType().toString());

        // Get splits
        List<ExpenseSplit> splits = expenseSplitRepository.findByExpense(expense);
        List<ExpenseResponse.ExpenseSplitInfo> splitInfos = new ArrayList<>();

        for (ExpenseSplit split : splits) {
            ExpenseResponse.ExpenseSplitInfo info = new ExpenseResponse.ExpenseSplitInfo(
                    split.getUser().getUserId(),
                    split.getUser().getFullName(),
                    split.getAmountOwed(),
                    split.getIsPaid()
            );
            splitInfos.add(info);
        }

        response.setSplits(splitInfos);

        return response;
    }
}