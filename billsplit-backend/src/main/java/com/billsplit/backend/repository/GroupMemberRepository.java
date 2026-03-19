package com.billsplit.backend.repository;

import com.billsplit.backend.model.Group;
import com.billsplit.backend.model.GroupMember;
import com.billsplit.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {

    List<GroupMember> findByGroupAndIsActive(Group group, Boolean isActive);

    List<GroupMember> findByUserAndIsActive(User user, Boolean isActive);

    Optional<GroupMember> findByGroupAndUser(Group group, User user);

    Boolean existsByGroupAndUser(Group group, User user);
}