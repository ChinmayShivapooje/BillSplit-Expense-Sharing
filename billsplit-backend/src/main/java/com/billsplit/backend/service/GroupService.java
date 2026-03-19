package com.billsplit.backend.service;

import com.billsplit.backend.dto.request.CreateGroupRequest;
import com.billsplit.backend.dto.response.GroupResponse;
import com.billsplit.backend.dto.response.UserResponse;
import com.billsplit.backend.exception.BadRequestException;
import com.billsplit.backend.exception.ResourceNotFoundException;
import com.billsplit.backend.model.Group;
import com.billsplit.backend.model.GroupMember;
import com.billsplit.backend.model.User;
import com.billsplit.backend.repository.GroupMemberRepository;
import com.billsplit.backend.repository.GroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GroupService {

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    private UserService userService;

    @Transactional
    public GroupResponse createGroup(CreateGroupRequest request, Long creatorId) {
        User creator = userService.findById(creatorId);

        // Create group
        Group group = new Group();
        group.setGroupName(request.getGroupName());
        group.setDescription(request.getDescription());
        group.setCreatedBy(creator);

        Group savedGroup = groupRepository.save(group);

        // Add creator as member
        GroupMember creatorMember = new GroupMember(savedGroup, creator);
        groupMemberRepository.save(creatorMember);

        // Add other members if provided
        if (request.getMemberIds() != null && !request.getMemberIds().isEmpty()) {
            for (Long memberId : request.getMemberIds()) {
                if (!memberId.equals(creatorId)) {
                    User member = userService.findById(memberId);
                    GroupMember groupMember = new GroupMember(savedGroup, member);
                    groupMemberRepository.save(groupMember);
                }
            }
        }

        return convertToGroupResponse(savedGroup);
    }

    public List<GroupResponse> getUserGroups(Long userId) {
        List<Group> groups = groupRepository.findGroupsByUserId(userId);
        return groups.stream()
                .map(this::convertToGroupResponse)
                .collect(Collectors.toList());
    }

    public GroupResponse getGroupById(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found with id: " + groupId));

        // Check if user is member of this group
        if (!isUserMemberOfGroup(groupId, userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        return convertToGroupResponse(group);
    }

    @Transactional
    public void addMember(Long groupId, Long userId, Long memberToAddId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        // Check if requester is member
        if (!isUserMemberOfGroup(groupId, userId)) {
            throw new BadRequestException("You are not a member of this group");
        }

        // Check if user to add already exists
        User memberToAdd = userService.findById(memberToAddId);
        if (groupMemberRepository.existsByGroupAndUser(group, memberToAdd)) {
            throw new BadRequestException("User is already a member of this group");
        }

        // Add member
        GroupMember groupMember = new GroupMember(group, memberToAdd);
        groupMemberRepository.save(groupMember);
    }

    @Transactional
    public void removeMember(Long groupId, Long userId, Long memberToRemoveId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        User memberToRemove = userService.findById(memberToRemoveId);

        // Check if requester is the creator or removing themselves
        if (!group.getCreatedBy().getUserId().equals(userId) && !memberToRemoveId.equals(userId)) {
            throw new BadRequestException("Only group creator can remove members");
        }

        GroupMember groupMember = groupMemberRepository.findByGroupAndUser(group, memberToRemove)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found in group"));

        groupMember.setIsActive(false);
        groupMemberRepository.save(groupMember);
    }

    public boolean isUserMemberOfGroup(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));
        User user = userService.findById(userId);
        return groupMemberRepository.existsByGroupAndUser(group, user);
    }

    public List<User> getGroupMembers(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));

        List<GroupMember> members = groupMemberRepository.findByGroupAndIsActive(group, true);
        return members.stream()
                .map(GroupMember::getUser)
                .collect(Collectors.toList());
    }

    private GroupResponse convertToGroupResponse(Group group) {
        GroupResponse response = new GroupResponse();
        response.setGroupId(group.getGroupId());
        response.setGroupName(group.getGroupName());
        response.setDescription(group.getDescription());
        response.setCreatedBy(userService.convertToUserResponse(group.getCreatedBy()));

        // Get members
        List<User> members = getGroupMembers(group.getGroupId());
        List<UserResponse> memberResponses = members.stream()
                .map(userService::convertToUserResponse)
                .collect(Collectors.toList());
        response.setMembers(memberResponses);

        return response;
    }
}