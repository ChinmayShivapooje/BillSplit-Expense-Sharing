package com.billsplit.backend.repository;

import com.billsplit.backend.model.Expense;
import com.billsplit.backend.model.Group;
import com.billsplit.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByGroupOrderByExpenseDateDesc(Group group);

    List<Expense> findByPaidByOrderByExpenseDateDesc(User paidBy);

    List<Expense> findByGroupAndExpenseDateBetween(Group group,
                                                   LocalDate startDate,
                                                   LocalDate endDate);

    List<Expense> findByGroupAndCategory(Group group, String category);
}