package open.api.coc.clans.clean.domain.monitoring.model;

public enum JobResult {

    SUCCESS,
    PARTIAL, // 일부 대상만 실패
    FAILED,  // 작업이 중단되었거나 대상의 절반 이상 실패
    SKIPPED; // 수집하지 않는 시간

    public boolean isSucceeded() {
        return this == SUCCESS || this == PARTIAL;
    }

}
