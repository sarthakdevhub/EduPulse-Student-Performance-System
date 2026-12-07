package com.studentperformance.dto;

public class PerformanceBucketItem {

    private String range;
    private long count;

    public PerformanceBucketItem(String range, long count) {
        this.range = range;
        this.count = count;
    }

    public String getRange() {
        return range;
    }

    public long getCount() {
        return count;
    }
}
