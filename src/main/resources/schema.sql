-- 엔티티로 관리하지 않는 테이블만 둔다. 나머지는 Hibernate(ddl-auto)가 만든다.
create table if not exists persistent_logins (
    username varchar(64) not null,
    series varchar(64) primary key,
    token varchar(64) not null,
    last_used timestamp not null
);
