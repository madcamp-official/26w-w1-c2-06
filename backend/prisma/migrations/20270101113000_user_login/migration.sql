-- 로그인 아이디와 비밀번호. 구글로 가입한 사람은 비어 있어요
ALTER TABLE `User` ADD COLUMN `loginId` VARCHAR(20) NULL;
ALTER TABLE `User` ADD COLUMN `passwordHash` VARCHAR(255) NULL;

-- 이미 있던 사람에게는 겹치지 않는 닉네임을 먼저 채워요
ALTER TABLE `User` ADD COLUMN `nickname` VARCHAR(20) NULL;
UPDATE `User` SET `nickname` = CONCAT('캠퍼', `id`);
ALTER TABLE `User` MODIFY `nickname` VARCHAR(20) NOT NULL;

CREATE UNIQUE INDEX `User_loginId_key` ON `User`(`loginId`);
CREATE UNIQUE INDEX `User_nickname_key` ON `User`(`nickname`);
