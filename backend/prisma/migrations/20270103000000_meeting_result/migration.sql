-- AlterTable
ALTER TABLE `MeetingMember` ADD COLUMN `resultClosedAt` DATETIME(3) NULL;

-- 이 기능이 생기기 전에 끝난 모임은 이미 본 것으로 해요. 옛 결과가 한꺼번에 뜨지 않게요
UPDATE `MeetingMember`
SET `resultClosedAt` = UTC_TIMESTAMP(3)
WHERE `meetingId` IN (SELECT `id` FROM `Meeting` WHERE `confirmAt` <= UTC_TIMESTAMP(3));
