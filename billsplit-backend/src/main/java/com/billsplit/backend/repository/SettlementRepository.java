package com.billsplit.backend.repository;

import com.billsplit.backend.model.Group;
import com.billsplit.backend.model.Settlement;
import com.billsplit.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SettlementRepository extends JpaRepository<Settlement, Long> {

    List<Settlement> findByGroupOrderBySettlementDateDesc(Group group);

    List<Settlement> findByPaidByOrPaidToOrderBySettlementDateDesc(User paidBy, User paidTo);

    List<Settlement> findByGroupAndPaidBy(Group group, User paidBy);

    List<Settlement> findByGroupAndPaidTo(Group group, User paidTo);
}