package com.billsplit.backend.repository;

import com.billsplit.backend.model.Expense;
import com.billsplit.backend.model.ExpenseSplit;
import com.billsplit.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit, Long> {

    List<ExpenseSplit> findByExpense(Expense expense);

    List<ExpenseSplit> findByUserAndIsPaid(User user, Boolean isPaid);

    @Query("SELECT es FROM ExpenseSplit es WHERE es.expense.group.groupId = :groupId " +
            "AND es.user.userId = :userId AND es.isPaid = false")
    List<ExpenseSplit> findUnpaidSplitsByGroupAndUser(@Param("groupId") Long groupId,
                                                      @Param("userId") Long userId);

    @Query("SELECT SUM(es.amountOwed) FROM ExpenseSplit es " +
            "WHERE es.user.userId = :userId AND es.isPaid = false")
    BigDecimal getTotalOwedByUser(@Param("userId") Long userId);
}