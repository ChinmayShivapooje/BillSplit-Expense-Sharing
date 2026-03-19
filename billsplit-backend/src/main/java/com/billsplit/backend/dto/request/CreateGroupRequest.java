package com.billsplit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class CreateGroupRequest {

    @NotBlank(message = "Group name is required")
    private String groupName;

    private String description;

    private List<Long> memberIds; // Initial members to add

    // Constructors
    public CreateGroupRequest() {
    }

    public CreateGroupRequest(String groupName, String description) {
        this.groupName = groupName;
        this.description = description;
    }

    // Getters and Setters
    public String getGroupName() {
        return groupName;
    }

    public void setGroupName(String groupName) {
        this.groupName = groupName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<Long> getMemberIds() {
        return memberIds;
    }

    public void setMemberIds(List<Long> memberIds) {
        this.memberIds = memberIds;
    }
}