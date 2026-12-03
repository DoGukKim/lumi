/** 기기 연결 상태 ground truth 조회. 네이티브 모듈 미탑재(리빌드 전 dev client)·조회 실패 시 오프라인 확정 불가로 false. */
export async function getIsDeviceOffline(): Promise<boolean> {
  try {
    const Network = await import('expo-network');
    const state = await Network.getNetworkStateAsync();
    return state.isConnected === false || state.isInternetReachable === false;
  } catch {
    return false;
  }
}
