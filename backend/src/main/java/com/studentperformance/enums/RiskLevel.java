package com.studentperformance.enums;

public enum RiskLevel {
    LOW_RISK("Low Risk"),
    MEDIUM_RISK("Medium Risk"),
    HIGH_RISK("High Risk");

    private final String displayName;

    RiskLevel(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
