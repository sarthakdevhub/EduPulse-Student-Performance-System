package com.studentperformance.dto;

public class RiskDistributionItem {

    private String riskLevel;
    private String label;
    private long count;
    private double percentage;

    public RiskDistributionItem(String riskLevel, String label, long count, double percentage) {
        this.riskLevel = riskLevel;
        this.label = label;
        this.count = count;
        this.percentage = percentage;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public String getLabel() {
        return label;
    }

    public long getCount() {
        return count;
    }

    public double getPercentage() {
        return percentage;
    }
}
