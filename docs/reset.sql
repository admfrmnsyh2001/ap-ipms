DROP TABLE `adminevent`;
CREATE TABLE `adminevent` (
    `id` integer not null primary key autoincrement, 
    `name` varchar(255) null, 
    `collection` varchar(255) null, 
    `key` varchar(255) null, 
    `payload` json null, 
    `at` datetime null
);

DROP TABLE `local_adminevent`;
CREATE TABLE `local_adminevent` (
    `id` integer not null primary key autoincrement, 
    `name` varchar(255) null, 
    `collection` varchar(255) null, 
    `key` varchar(255) null, 
    `payload` json null, 
    `at` datetime null
);
