package com.billsplit.backend.service;

import com.billsplit.backend.dto.request.SettleUpRequest;
import com.billsplit.backend.dto.response.BalanceResponse;
import com.billsplit.backend.exception.BadRequestException;
import com.billsplit.backend.exception.ResourceNotFoundException;
import com.billsplit.backend.model.*;
import com.billsplit.backend.repository.ExpenseRepository;
import com.billsplit.backend.repository.ExpenseSplitRepository;
import com.billsplit.backend.repository.GroupRepository;
import com.billsplit.backend.repository.SettlementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SettlementService {

    @Autowired
    private SettlementRepository settlementRepository;

    @Autowired
    private ExpenseSplitRepository expenseSplitRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private GroupService groupService;

    @Transactional
    public void settleUp(SettleUpRequest request, Long userId) {
        if (!groupService.isUserMemberOfGroup(request.getGroupId(), userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        User paidBy = userService.findById(request.getPaidById());
        User paidTo = userService.findById(request.getPaidToId());

        // Validate amount
        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Settlement amount must be positive");
        }

        // Create settlement record
        Settlement settlement = new Settlement();
        settlement.setGroup(group);
        settlement.setPaidBy(paidBy);
        settlement.setPaidTo(paidTo);
        settlement.setAmount(request.getAmount());
        settlement.setSettlementDate(request.getSettlementDate());
        settlement.setNotes(request.getNotes());

        settlementRepository.save(settlement);

        // Mark relevant expense splits as paid
        markExpenseSplitsAsPaid(request.getGroupId(), request.getPaidById(),
                request.getPaidToId(), request.getAmount());
    }

    private void markExpenseSplitsAsPaid(Long groupId, Long paidById,
                                         Long paidToId, BigDecimal amount) {
        // Get all unpaid splits where paidBy owes money to paidTo in this group
        List<ExpenseSplit> unpaidSplits = expenseSplitRepository
                .findUnpaidSplitsByGroupAndUser(groupId, paidById);

        BigDecimal remainingAmount = amount;

        for (ExpenseSplit split : unpaidSplits) {
            if (split.getExpense().getPaidBy().getUserId().equals(paidToId)) {
                if (remainingAmount.compareTo(split.getAmountOwed()) >= 0) {
                    split.setIsPaid(true);
                    remainingAmount = remainingAmount.subtract(split.getAmountOwed());
                    expenseSplitRepository.save(split);
                } else {
                    // Partial payment - adjust the amount
                    split.setAmountOwed(split.getAmountOwed().subtract(remainingAmount));
                    expenseSplitRepository.save(split);
                    break;
                }
            }
        }
    }

    public BalanceResponse getGroupBalance(Long groupId, Long userId) {
        if (!groupService.isUserMemberOfGroup(groupId, userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        return calculateBalance(groupId, userId);
    }

    public BalanceResponse getUserTotalBalance(Long userId) {
        User user = userService.findById(userId);

        // Get all groups user is part of
        List<Group> groups = groupRepository.findGroupsByUserId(userId);

        BigDecimal totalOwed = BigDecimal.ZERO;
        BigDecimal totalLent = BigDecimal.ZERO;
        List<BalanceResponse.BalanceDetail> allDetails = new ArrayList<>();

        for (Group group : groups) {
            BalanceResponse groupBalance = calculateBalance(group.getGroupId(), userId);
            totalOwed = totalOwed.add(groupBalance.getTotalOwed());
            totalLent = totalLent.add(groupBalance.getTotalLent());

            if (groupBalance.getBalanceDetails() != null) {
                allDetails.addAll(groupBalance.getBalanceDetails());
            }
        }

        BalanceResponse response = new BalanceResponse();
        response.setTotalOwed(totalOwed);
        response.setTotalLent(totalLent);
        response.setNetBalance(totalLent.subtract(totalOwed));
        response.setBalanceDetails(allDetails);

        return response;
    }

    private BalanceResponse calculateBalance(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        // Calculate what user owes
        List<ExpenseSplit> owedSplits = expenseSplitRepository
                .findUnpaidSplitsByGroupAndUser(groupId, userId);

        BigDecimal totalOwed = owedSplits.stream()
                .map(ExpenseSplit::getAmountOwed)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate what others owe to user
        List<Expense> userExpenses = expenseRepository.findByGroupOrderByExpenseDateDesc(group)
                .stream()
                .filter(e -> e.getPaidBy().getUserId().equals(userId))
                .collect(Collectors.toList());

        BigDecimal totalLent = BigDecimal.ZERO;
        for (Expense expense : userExpenses) {
            List<ExpenseSplit> splits = expenseSplitRepository.findByExpense(expense);
            BigDecimal unpaidAmount = splits.stream()
                    .filter(s -> !s.getIsPaid() && !s.getUser().getUserId().equals(userId))
                    .map(ExpenseSplit::getAmountOwed)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalLent = totalLent.add(unpaidAmount);
        }

        // Create balance details
        List<BalanceResponse.BalanceDetail> details = new ArrayList<>();

        // Add who user owes
        Map<Long, BigDecimal> owesToMap = new HashMap<>();
        for (ExpenseSplit split : owedSplits) {
            Long payerId = split.getExpense().getPaidBy().getUserId();
            if (!payerId.equals(userId)) {
                owesToMap.merge(payerId, split.getAmountOwed(), BigDecimal::add);
            }
        }

        for (Map.Entry<Long, BigDecimal> entry : owesToMap.entrySet()) {
            User payer = userService.findById(entry.getKey());
            details.add(new BalanceResponse.BalanceDetail(
                    payer.getUserId(),
                    payer.getFullName(),
                    entry.getValue(),
                    "owes"
            ));
        }

        BalanceResponse response = new BalanceResponse();
        response.setTotalOwed(totalOwed);
        response.setTotalLent(totalLent);
        response.setNetBalance(totalLent.subtract(totalOwed));
        response.setBalanceDetails(details);

        return response;
    }
}