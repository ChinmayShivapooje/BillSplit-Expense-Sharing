package com.billsplit.backend.repository;

import com.billsplit.backend.model.Group;
import com.billsplit.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {

    List<Group> findByCreatedBy(User user);

    @Query("SELECT g FROM Group g JOIN GroupMember gm ON g.groupId = gm.group.groupId " +
            "WHERE gm.user.userId = :userId AND gm.isActive = true")
    List<Group> findGroupsByUserId(@Param("userId") Long userId);
}