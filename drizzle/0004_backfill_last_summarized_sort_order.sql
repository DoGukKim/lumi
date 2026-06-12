-- 의미 변환: last_summarized_index(요약된 sent 메시지 개수) → 마지막 요약 메시지의 sort_order.
-- 기존값 N에 대해 "첫 N개 sent 메시지 중 최대 sort_order"를 구한다.
-- sent 메시지가 N개 미만이면 전체 sent의 최대 sort_order로 수렴, 0개면 0 (summary 존재 시 클라이언트 가드 하에서 안전).
UPDATE `chat_rooms`
SET `last_summarized_index` = COALESCE((
  SELECT MAX(`s`.`sort_order`) FROM `chat_messages` `s`
  WHERE `s`.`room_id` = `chat_rooms`.`id` AND `s`.`status` = 'sent'
    AND (
      SELECT COUNT(*) FROM `chat_messages` `m2`
      WHERE `m2`.`room_id` = `s`.`room_id` AND `m2`.`status` = 'sent'
        AND `m2`.`sort_order` <= `s`.`sort_order`
    ) <= `chat_rooms`.`last_summarized_index`
), 0)
WHERE `summary` IS NOT NULL AND `last_summarized_index` > 0;
