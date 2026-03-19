package com.billsplit.backend.controller;

import com.billsplit.backend.dto.request.CreateGroupRequest;
import com.billsplit.backend.dto.response.GroupResponse;
import com.billsplit.backend.model.User;
import com.billsplit.backend.service.GroupService;
import com.billsplit.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class GroupController {

    @Autowired
    private GroupService groupService;

    @Autowired
    private UserService userService;

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userService.findByUsername(username);
        return user.getUserId();
    }

    @PostMapping
    public ResponseEntity<?> createGroup(@Valid @RequestBody CreateGroupRequest request) {
        Long userId = getCurrentUserId();
        GroupResponse groupResponse = groupService.createGroup(request, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Group created successfully");
        response.put("group", groupResponse);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<GroupResponse>> getUserGroups() {
        Long userId = getCurrentUserId();
        List<GroupResponse> groups = groupService.getUserGroups(userId);
        return ResponseEntity.ok(groups);
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<GroupResponse> getGroupById(@PathVariable Long groupId) {
        Long userId = getCurrentUserId();
        GroupResponse group = groupService.getGroupById(groupId, userId);
        return ResponseEntity.ok(group);
    }

    @PostMapping("/{groupId}/members")
    public ResponseEntity<?> addMember(@PathVariable Long groupId,
                                       @RequestBody Map<String, Long> request) {
        Long userId = getCurrentUserId();
        Long memberToAddId = request.get("userId");

        groupService.addMember(groupId, userId, memberToAddId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Member added successfully");

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{groupId}/members/{memberId}")
    public ResponseEntity<?> removeMember(@PathVariable Long groupId,
                                          @PathVariable Long memberId) {
        Long userId = getCurrentUserId();
        groupService.removeMember(groupId, userId, memberId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Member removed successfully");

        return ResponseEntity.ok(response);
    }
}
