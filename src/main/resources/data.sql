-- 클랜이 하나도 없을 때만 기본 클랜을 넣는다. (재기동 시 삭제한 클랜이 되살아나지 않도록)
-- tb_clan 존재 여부로 판단하므로 tb_clan_content 를 먼저 넣는다.
insert into tb_clan_content (tag, clan_war_yn, war_league_yn, clan_capital_yn, clan_war_parallel_yn)
select seed.* from (
    select '#2QJUL08V9' as tag, 'Y' as clan_war_yn, 'Y' as war_league_yn, 'Y' as clan_capital_yn, 'N' as clan_war_parallel_yn
    union all select '#2QG0G20RR', 'Y', 'Y', 'Y', 'N'
    union all select '#2LPP8PUCG', 'Y', 'Y', 'Y', 'N'
    union all select '#2L209LC8P', 'Y', 'Y', 'Y', 'N'
    union all select '#2QV0R0L8R', 'Y', 'Y', 'N', 'N'
    union all select '#2GJGRU920', 'Y', 'Y', 'Y', 'N'
    union all select '#2GPGU92Q2', 'N', 'Y', 'N', 'N'
    union all select '#2GY9YL0J9', 'N', 'N', 'N', 'Y'
    union all select '#2QJLPVPQU', 'N', 'N', 'N', 'Y'
    union all select '#229V992R8', 'N', 'Y', 'N', 'N'
    union all select '#2G9GU9PLU', 'N', 'Y', 'N', 'N'
    union all select '#2PLJJLY89', 'N', 'Y', 'N', 'N'
    union all select '#2PUPJ09VP', 'N', 'Y', 'N', 'N'
    union all select '#2LJ0U02YJ', 'N', 'N', 'N', 'N'
) seed
where not exists (select 1 from tb_clan);

insert into tb_clan (tag, name, orders, visible_yn, reg_date)
select seed.*, now(6) from (
    select '#2QJUL08V9' as tag, '아카데미' as name, 2 as orders, 'Y' as visible_yn
    union all select '#2QG0G20RR', '아카데미 2.0', 2, 'Y'
    union all select '#2LPP8PUCG', '아카데미 3.0', 3, 'Y'
    union all select '#2L209LC8P', '아카데미 4.0', 4, 'Y'
    union all select '#2QV0R0L8R', '아카데미 5.0', 5, 'Y'
    union all select '#2GJGRU920', 'Academe', 6, 'Y'
    union all select '#2GPGU92Q2', 'TEAM Academe', 7, 'Y'
    union all select '#2GY9YL0J9', 'TEAM Bcademe', 8, 'Y'
    union all select '#2QJLPVPQU', 'TEAM Ccademe', 9, 'Y'
    union all select '#229V992R8', '클랜전리그', 20, 'Y'
    union all select '#2G9GU9PLU', '육룡이 나르샤', 21, 'Y'
    union all select '#2PLJJLY89', '가래떡에 꿀', 22, 'Y'
    union all select '#2PUPJ09VP', '가래떡에 설탕', 23, 'Y'
    union all select '#2LJ0U02YJ', '아카데미 쉼터', 99, 'Y'
) seed
where not exists (select 1 from tb_clan);
