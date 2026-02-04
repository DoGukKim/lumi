import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  fabButton: {
    position: 'absolute',
    bottom: '5%',
    left: '5%',
  },
  profileButton: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  testButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  trashButton: {
    position: 'absolute',
    left: 20,
    zIndex: 10,
    padding: 8,
  },

  bottomSheetScrollView: {
    flex: 1,
  },
  bottomSheetContentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  // 상단 기본 카테고리 섹션
  defaultCategorySection: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  defaultCategoryCard: {
    flex: 1,
    minHeight: 100,
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  defaultCategoryCardSelected: {
    borderWidth: 2,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  defaultCategoryIcon: {
    position: 'absolute',
    bottom: 12,
    right: 14,
  },
  iconEmoji: {
    fontSize: 28,
  },
  // 구분선
  sectionDivider: {
    height: 1,
    marginBottom: 16,
  },
  // 기존 카테고리 그리드
  categoryGrid: {
    gap: 12,
  },
  categoryCardWrapper: {
    width: '48%',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});
